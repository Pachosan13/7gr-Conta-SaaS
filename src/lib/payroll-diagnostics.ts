import { supabase } from './supabase';

export interface DiagnosticResult {
  success: boolean;
  issues: string[];
  warnings: string[];
  data: any;
}

export async function diagnosePayrollCalculation(periodoId: string, sucursalId: string): Promise<DiagnosticResult> {
  const issues: string[] = [];
  const warnings: string[] = [];
  const data: any = {};

  try {
    console.log('🔍 Iniciando diagnóstico de cálculo de planilla...');

    // 1. Verificar período
    const { data: periodo, error: periodoError } = await supabase
      .from('hr_periodo')
      .select('*')
      .eq('id', periodoId)
      .single();

    if (periodoError || !periodo) {
      issues.push(`❌ Error obteniendo período: ${periodoError?.message || 'No encontrado'}`);
      return { success: false, issues, warnings, data };
    }

    data.periodo = periodo;
    console.log('✅ Período encontrado:', periodo);

    // 2. Verificar reglas fiscales
    const periodoStartDate = new Date(periodo.fecha_inicio);
    const periodoEndDate = new Date(periodo.fecha_fin);

    // ISR Rules
    const { data: isrRules, error: isrError } = await supabase
      .from('rule_isr_tramo')
      .select('*')
      .lte('valid_from', periodoEndDate.toISOString().split('T')[0])
      .or(`valid_to.gte.${periodoStartDate.toISOString().split('T')[0]},valid_to.is.null`)
      .order('bracket_min');

    if (isrError) {
      issues.push(`❌ Error obteniendo reglas ISR: ${isrError.message}`);
    } else if (!isrRules || isrRules.length === 0) {
      issues.push('❌ No hay reglas ISR configuradas para este período');
    } else {
      data.isrRules = isrRules;
      console.log('✅ Reglas ISR encontradas:', isrRules.length);
    }

    // CSS Rules
    const { data: cssRates, error: cssError } = await supabase
      .from('rule_css_rate')
      .select('*')
      .lte('valid_from', periodoEndDate.toISOString().split('T')[0])
      .or(`valid_to.gte.${periodoStartDate.toISOString().split('T')[0]},valid_to.is.null`)
      .single();

    if (cssError || !cssRates) {
      issues.push(`❌ Error obteniendo reglas CSS: ${cssError?.message || 'No encontradas'}`);
    } else {
      data.cssRates = cssRates;
      console.log('✅ Reglas CSS encontradas');
    }

    // EDU Rules
    const { data: eduRates, error: eduError } = await supabase
      .from('rule_edu_rate')
      .select('*')
      .lte('valid_from', periodoEndDate.toISOString().split('T')[0])
      .or(`valid_to.gte.${periodoStartDate.toISOString().split('T')[0]},valid_to.is.null`)
      .single();

    if (eduError || !eduRates) {
      issues.push(`❌ Error obteniendo reglas EDU: ${eduError?.message || 'No encontradas'}`);
    } else {
      data.eduRates = eduRates;
      console.log('✅ Reglas EDU encontradas');
    }

    // Overtime Rules
    const { data: overtimeRules, error: overtimeError } = await supabase
      .from('rule_overtime')
      .select('*')
      .lte('valid_from', periodoEndDate.toISOString().split('T')[0])
      .or(`valid_to.gte.${periodoStartDate.toISOString().split('T')[0]},valid_to.is.null`);

    if (overtimeError) {
      issues.push(`❌ Error obteniendo reglas horas extra: ${overtimeError.message}`);
    } else {
      data.overtimeRules = overtimeRules;
      console.log('✅ Reglas horas extra encontradas:', overtimeRules?.length || 0);
    }

    // 3. Verificar configuración de sucursal
    const { data: ruleConfig, error: configError } = await supabase
      .from('rule_config')
      .select('*')
      .eq('sucursal_id', sucursalId)
      .single();

    if (configError && (configError as any).code === 'PGRST116') {
      warnings.push('⚠️ No hay configuración de reglas para esta sucursal (se creará automáticamente)');
    } else if (configError) {
      issues.push(`❌ Error obteniendo configuración de sucursal: ${configError.message}`);
    } else {
      data.ruleConfig = ruleConfig;
      console.log('✅ Configuración de sucursal encontrada');
    }

    // 4. Verificar empleados
    const { data: empleados, error: empleadosError } = await supabase
      .from('hr_empleado')
      .select('*')
      .eq('sucursal_id', sucursalId)
      .eq('activo', true);

    if (empleadosError) {
      issues.push(`❌ Error obteniendo empleados: ${empleadosError.message}`);
    } else if (!empleados || empleados.length === 0) {
      issues.push('❌ No hay empleados activos en esta sucursal');
    } else {
      data.empleados = empleados;
      console.log('✅ Empleados encontrados:', empleados.length);
    }

    // 5. Verificar entradas de planilla
    const { data: entries, error: entriesError } = await supabase
      .from('hr_entry')
      .select('empleado_id, code, monto, qty, hr_codigo!inner(tipo)')
      .eq('periodo_id', periodoId)
      .eq('sucursal_id', sucursalId);

    if (entriesError) {
      issues.push(`❌ Error obteniendo entradas: ${entriesError.message}`);
    } else if (!entries || entries.length === 0) {
      issues.push('❌ No hay entradas de planilla para este período');
    } else {
      data.entries = entries;
      console.log('✅ Entradas encontradas:', entries.length);

      // Verificar tipos de códigos
      const codeTypes = new Map<string, string>();
      entries.forEach((entry: any) => {
        if (entry.hr_codigo) {
          codeTypes.set(entry.code, entry.hr_codigo.tipo);
        }
      });

      data.codeTypes = Object.fromEntries(codeTypes);
      console.log('✅ Tipos de códigos:', data.codeTypes);

      // Verificar entradas con montos válidos
      const invalidEntries = entries.filter((entry: any) => 
        !entry.monto || entry.monto <= 0 || isNaN(entry.monto)
      );

      if (invalidEntries.length > 0) {
        warnings.push(`⚠️ ${invalidEntries.length} entradas tienen montos inválidos (0 o negativos)`);
        data.invalidEntries = invalidEntries;
      }

      // Verificar códigos sin tipo
      const entriesWithoutType = entries.filter((entry: any) => !entry.hr_codigo);
      if (entriesWithoutType.length > 0) {
        issues.push(`❌ ${entriesWithoutType.length} entradas tienen códigos sin tipo definido`);
        data.entriesWithoutType = entriesWithoutType;
      }
    }

    // 6. Verificar deducciones
    const { data: deducciones, error: deduccionesError } = await supabase
      .from('hr_deduccion')
      .select('*')
      .eq('sucursal_id', sucursalId)
      .eq('activo', true)
      .gt('saldo', 0);

    if (deduccionesError) {
      issues.push(`❌ Error obteniendo deducciones: ${deduccionesError.message}`);
    } else {
      data.deducciones = deducciones || [];
      console.log('✅ Deducciones encontradas:', data.deducciones.length);
    }

    // 7. Verificar resultados existentes
    const { data: resultados, error: resultadosError } = await supabase
      .from('hr_resultado')
      .select('*')
      .eq('periodo_id', periodoId);

    if (resultadosError) {
      warnings.push(`⚠️ Error obteniendo resultados existentes: ${resultadosError.message}`);
    } else {
      data.resultadosExistentes = resultados || [];
      console.log('✅ Resultados existentes:', data.resultadosExistentes.length);
    }

    // 8. Análisis de datos
    if (data.entries && data.empleados) {
      const empleadosConEntradas = new Set(data.entries.map((e: any) => e.empleado_id));
      const empleadosSinEntradas = data.empleados.filter((emp: any) => !empleadosConEntradas.has(emp.id));
      
      if (empleadosSinEntradas.length > 0) {
        warnings.push(`⚠️ ${empleadosSinEntradas.length} empleados no tienen entradas de planilla`);
        data.empleadosSinEntradas = empleadosSinEntradas;
      }

      const entradasSinEmpleado = data.entries.filter((entry: any) => 
        !data.empleados.find((emp: any) => emp.id === entry.empleado_id)
      );

      if (entradasSinEmpleado.length > 0) {
        issues.push(`❌ ${entradasSinEmpleado.length} entradas pertenecen a empleados inexistentes`);
        data.entradasSinEmpleado = entradasSinEmpleado;
      }
    }

    console.log('🔍 Diagnóstico completado');
    console.log('Issues:', issues);
    console.log('Warnings:', warnings);

    return {
      success: issues.length === 0,
      issues,
      warnings,
      data
    };

  } catch (error: any) {
    console.error('❌ Error en diagnóstico:', error);
    return {
      success: false,
      issues: [`❌ Error inesperado en diagnóstico: ${error.message}`],
      warnings: [],
      data: {}
    };
  }
}

export function formatDiagnosticResult(result: DiagnosticResult): string {
  let output = '🔍 DIAGNÓSTICO DE CÁLCULO DE PLANILLA\n';
  output += '=' .repeat(50) + '\n\n';

  if (result.success) {
    output += '✅ El cálculo de planilla debería funcionar correctamente\n\n';
  } else {
    output += '❌ Se encontraron problemas que impiden el cálculo:\n\n';
    result.issues.forEach(issue => {
      output += `${issue}\n`;
    });
    output += '\n';
  }

  if (result.warnings.length > 0) {
    output += '⚠️ ADVERTENCIAS:\n';
    result.warnings.forEach(warning => {
      output += `${warning}\n`;
    });
    output += '\n';
  }

  if (result.data.periodo) {
    output += `📅 Período: ${result.data.periodo.periodo_mes}/${result.data.periodo.periodo_ano}\n`;
    output += `📊 Estado: ${result.data.periodo.estado}\n`;
    output += `📈 Frecuencia: ${result.data.periodo.frecuencia || 'mensual'}\n\n`;
  }

  if (result.data.empleados) {
    output += `👥 Empleados activos: ${result.data.empleados.length}\n`;
  }

  if (result.data.entries) {
    output += `📝 Entradas de planilla: ${result.data.entries.length}\n`;
    
    if (result.data.codeTypes) {
      output += `🏷️ Tipos de códigos:\n`;
      Object.entries(result.data.codeTypes).forEach(([code, tipo]) => {
        output += `   - ${code}: ${tipo}\n`;
      });
    }
  }

  if (result.data.deducciones) {
    output += `💰 Deducciones activas: ${result.data.deducciones.length}\n`;
  }

  if (result.data.resultadosExistentes) {
    output += `📊 Resultados existentes: ${result.data.resultadosExistentes.length}\n`;
  }

  return output;
}
