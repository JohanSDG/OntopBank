/**
 * TopBank | OntopBank Legal Document & 2-Page PDF/Word Contract Generator
 * Replica exactamente el diseño visual del documento Word de Ontop:
 *  - Franja lateral izquierda vertical en gradiente coral-rosa (#FF9482 -> #FF1E62)
 *  - Logo oficial "^ ontop" en coral + Sello circular dentado "LEGAL ontop"
 *  - 2 Hojas tamaño Carta/A4 con Resumen del Cliente, Plan de Pagos *24 meses al 8% anual,
 *    Cláusula de Abono a Capital sin penalidad y Políticas de Privacidad de OntopBank.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OntopLegalContractGenerator = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMoney(num) {
    const val = Number(num) || 0;
    return val.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  // Calcula el plan financiero del préstamo con 8% de interés anual sobre el valor prestado:
  // - Montos menores a $25,000 USD -> 24 meses (2 años)
  // - Montos de $25,000 USD o mayores (>= 25000) -> 60 meses automáticamente (5 años)
  function calculateLoanSchedule8Percent(principalAmount) {
    const principal = Number(principalAmount) || 0;
    const is60Months = principal >= 25000;
    const termMonths = is60Months ? 60 : 24;
    const termYears = termMonths / 12; // 2 años (24m) o 5 años (60m)
    const annualInterestRate = 0.08; // 8% anual fijo sobre el valor prestado
    const totalInterestTerm = principal * annualInterestRate * termYears;
    const totalPayableTerm = principal + totalInterestTerm;

    const monthlyPrincipal = principal / termMonths;
    const monthlyInterest = totalInterestTerm / termMonths;
    const monthlyInstallment = totalPayableTerm / termMonths;

    const rows = [];
    let remainingPrincipal = principal;

    for (let m = 1; m <= termMonths; m++) {
      remainingPrincipal = Math.max(0, remainingPrincipal - monthlyPrincipal);
      rows.push({
        month: m,
        monthlyPrincipal,
        monthlyInterest,
        monthlyInstallment,
        remainingPrincipal: m === termMonths ? 0 : remainingPrincipal
      });
    }

    // Filas para la tabla impresa en la Hoja 1 (si son 60 meses, se agrupan en 20 trimestres/bloques o tabla compacta para caber en la Hoja 1 perfectamente)
    const displayRows = [];
    if (termMonths === 60) {
      let rem = principal;
      for (let q = 1; q <= 20; q++) {
        const startM = (q - 1) * 3 + 1;
        const endM = q * 3;
        rem = Math.max(0, rem - monthlyPrincipal * 3);
        displayRows.push({
          label: `Meses ${startM} al ${endM} (Cuota Mensual: $${formatMoney(monthlyInstallment)})`,
          shortLabel: `Mes ${startM}-${endM}`,
          month: endM,
          monthlyPrincipal: monthlyPrincipal * 3,
          monthlyInterest: monthlyInterest * 3,
          monthlyInstallment: monthlyInstallment * 3,
          unitMonthlyInstallment: monthlyInstallment,
          remainingPrincipal: q === 20 ? 0 : rem,
          isGroupedQuarter: true
        });
      }
    } else {
      for (const r of rows) {
        displayRows.push({
          label: `Mes ${r.month}`,
          shortLabel: `Mes ${r.month}`,
          month: r.month,
          monthlyPrincipal: r.monthlyPrincipal,
          monthlyInterest: r.monthlyInterest,
          monthlyInstallment: r.monthlyInstallment,
          unitMonthlyInstallment: r.monthlyInstallment,
          remainingPrincipal: r.remainingPrincipal,
          isGroupedQuarter: false
        });
      }
    }

    return {
      principal,
      termMonths,
      termYears,
      termLabel: `${termMonths} Meses`,
      termLabelWord: is60Months ? 'sesenta (60) meses' : 'veinticuatro (24) meses',
      annualRatePercent: 8,
      totalInterestTerm,
      totalPayableTerm,
      // Alias de compatibilidad hacia atrás para que todo el código existente use el total del plazo activo (24 o 60 meses)
      totalInterest24Months: totalInterestTerm,
      totalPayable24Months: totalPayableTerm,
      totalInterest12Months: totalInterestTerm,
      totalPayable12Months: totalPayableTerm,
      monthlyPrincipal,
      monthlyInterest,
      monthlyInstallment,
      rows,
      displayRows
    };
  }

  // Sello SVG "LEGAL ontop" idéntico al sello rojo/coral del documento Word de referencia
  function getLegalOntopStampSvg() {
    return `
      <svg width="96" height="96" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg" style="transform: rotate(-14deg); filter: drop-shadow(0 2px 4px rgba(244,63,94,0.18));">
        <!-- Borde exterior dentado tipo sello legal -->
        <circle cx="70" cy="70" r="62" fill="none" stroke="#F44E63" stroke-width="4" stroke-dasharray="6 4" />
        <circle cx="70" cy="70" r="55" fill="rgba(244, 78, 99, 0.05)" stroke="#F44E63" stroke-width="2.5" />
        <circle cx="70" cy="70" r="50" fill="none" stroke="#F44E63" stroke-width="1" stroke-dasharray="3 2" />
        <!-- Isotipo Chevron Ontop superior -->
        <path d="M70 22 L54 47 L63 47 L70 35 L77 47 L86 47 Z" fill="#F44E63" />
        <!-- Texto central LEGAL -->
        <text x="70" y="76" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Arial Black', sans-serif" font-weight="900" font-size="25" letter-spacing="1" fill="#F44E63">LEGAL</text>
        <!-- Texto inferior ontop -->
        <text x="70" y="99" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="700" font-size="16" fill="#F44E63">ontop</text>
      </svg>
    `;
  }

  // Logo SVG "^ ontop" en color coral oficial del documento Word
  function getOntopHeaderLogoSvg(redLogoSrc) {
    const imgTag = redLogoSrc
      ? `<img src="${redLogoSrc}" alt="Ontop" style="width:32px; height:32px; object-fit:contain; margin-right:6px;" />`
      : `<svg width="32" height="30" viewBox="0 0 40 36" xmlns="http://www.w3.org/2000/svg" style="margin-right:6px;">
           <path d="M20 2 L2 34 L12 34 L20 19 L28 34 L38 34 Z" fill="#F85A6A"/>
         </svg>`;

    return `
      <div style="display:inline-flex; align-items:center;">
        ${imgTag}
        <span style="font-family:'Plus Jakarta Sans', 'Inter', Arial, sans-serif; font-weight:800; font-size:28px; letter-spacing:-0.03em; color:#F85A6A;">ontop</span>
        <span style="font-family:'Plus Jakarta Sans', Arial, sans-serif; font-weight:700; font-size:11px; color:#6D28D9; background:#F3E8FF; border:1px solid #D8B4FE; border-radius:999px; padding:2px 8px; margin-left:8px; text-transform:uppercase;">Bank Credit</span>
      </div>
    `;
  }

  // Genera el HTML completo de 2 páginas exactas listas para PDF y Word manteniendo el diseño original
  function buildTwoPageContractHtml(client, options = {}) {
    const c = client || {};
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 10);
    const fullName = `${c.nombres || 'SOLICITANTE'} ${c.apellidos || ''}`.trim().toUpperCase();
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Estados Unidos / Internacional';
    const workplace = c.lugarTrabajo || 'Actividad Independiente / Corporativa';
    const jobFunctions = c.funcionesTrabajo || 'Profesional / Contratista';
    const incomeSource = c.fuenteIngresos || 'Cuenta bancaria EEUU';
    const score = c.scoreCredito || 650;
    const redLogoSrc = options.redLogoDataUrl || '/Contenido/red.jpg';

    const termM = schedule.termMonths;
    const is60 = termM === 60;
    const scheduleRowsHtml = is60
      ? Array.from({ length: 20 }, (_, i) => {
          const r1 = schedule.rows[i];
          const r2 = schedule.rows[i + 20];
          const r3 = schedule.rows[i + 40];
          return `
          <tr>
            <td style="padding:1.9px 5px; border-bottom:1px solid #E2E8F0; text-align:center; font-weight:800; color:#1E293B; background:#F8FAFC;">Mes ${r1.month}</td>
            <td style="padding:1.9px 5px; border-bottom:1px solid #E2E8F0; text-align:right; font-weight:700; color:#0F172A;">$${formatMoney(r1.monthlyInstallment)}</td>
            <td style="padding:1.9px 6px; border-bottom:1px solid #E2E8F0; border-right:1.5px solid #CBD5E1; text-align:right; color:#475569;">$${formatMoney(r1.remainingPrincipal)}</td>
            <td style="padding:1.9px 5px; border-bottom:1px solid #E2E8F0; text-align:center; font-weight:800; color:#1E293B; background:#F8FAFC;">Mes ${r2.month}</td>
            <td style="padding:1.9px 5px; border-bottom:1px solid #E2E8F0; text-align:right; font-weight:700; color:#0F172A;">$${formatMoney(r2.monthlyInstallment)}</td>
            <td style="padding:1.9px 6px; border-bottom:1px solid #E2E8F0; border-right:1.5px solid #CBD5E1; text-align:right; color:#475569;">$${formatMoney(r2.remainingPrincipal)}</td>
            <td style="padding:1.9px 5px; border-bottom:1px solid #E2E8F0; text-align:center; font-weight:800; color:#1E293B; background:#F8FAFC;">Mes ${r3.month}</td>
            <td style="padding:1.9px 5px; border-bottom:1px solid #E2E8F0; text-align:right; font-weight:700; color:#0F172A;">$${formatMoney(r3.monthlyInstallment)}</td>
            <td style="padding:1.9px 5px; border-bottom:1px solid #E2E8F0; text-align:right; color:#475569;">$${formatMoney(r3.remainingPrincipal)}</td>
          </tr>`;
        }).join('')
      : schedule.rows
          .map(
            (r) => `
        <tr>
          <td style="padding:1.8px 8px; border-bottom:1px solid #E2E8F0; text-align:center; font-weight:700; color:#1E293B;">Mes ${r.month}</td>
          <td style="padding:1.8px 8px; border-bottom:1px solid #E2E8F0; text-align:right;">$${formatMoney(r.monthlyPrincipal)} USD</td>
          <td style="padding:1.8px 8px; border-bottom:1px solid #E2E8F0; text-align:right; color:#047857;">$${formatMoney(r.monthlyInterest)} USD</td>
          <td style="padding:1.8px 8px; border-bottom:1px solid #E2E8F0; text-align:right; font-weight:800; color:#0F172A;">$${formatMoney(r.monthlyInstallment)} USD</td>
          <td style="padding:1.8px 8px; border-bottom:1px solid #E2E8F0; text-align:right; color:#475569;">$${formatMoney(r.remainingPrincipal)} USD</td>
        </tr>`
          )
          .join('');

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Contrato Oficial de Préstamo OntopBank - ${esc(fullName)}</title>
  <style>
    @page {
      size: letter portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif;
      background: #E2E8F0;
      color: #1E293B;
      line-height: 1.36;
      font-size: 10.5px;
    }
    .legal-sheet {
      position: relative;
      width: 8.5in;
      height: 11in;
      background: #FFFFFF;
      margin: 0 auto 24px auto;
      padding: 0.38in 0.55in 0.38in 0.76in;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.28);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
    }
    .legal-sheet:last-child {
      page-break-after: auto;
      break-after: auto;
      margin-bottom: 0;
    }
    /* Franja lateral izquierda vertical idéntica al modelo Word de Ontop */
    .ontop-left-ribbon {
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      width: 0.28in;
      background: linear-gradient(180deg, #FF9482 0%, #FF5E7E 52%, #FF1E62 100%);
    }
    .sheet-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 8px;
      border-bottom: 1.5px solid #F1F5F9;
      margin-bottom: 8px;
    }
    .doc-main-title {
      font-size: 13.5px;
      font-weight: 900;
      letter-spacing: 0.02em;
      color: #0F172A;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .approval-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #ECFDF5;
      border: 1px solid #6EE7B7;
      border-left: 4px solid #10B981;
      border-radius: 6px;
      padding: 6px 12px;
      margin-bottom: 7px;
    }
    .approval-banner strong {
      color: #065F46;
      font-size: 11px;
    }
    .parties-paragraph {
      font-size: 9.8px;
      color: #334155;
      text-align: justify;
      margin-bottom: 7px;
    }
    .summary-grid-box {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 8px 12px;
      margin-bottom: 7px;
    }
    .summary-col h4 {
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #6D28D9;
      margin-bottom: 4px;
      border-bottom: 1px solid #E2E8F0;
      padding-bottom: 2px;
    }
    .summary-line {
      font-size: 9.4px;
      margin-bottom: 2px;
      color: #1E293B;
    }
    .amortization-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5px;
      margin-bottom: 7px;
    }
    .amortization-table thead th {
      background: #0F172A;
      color: #FFFFFF;
      padding: 4px 8px;
      text-transform: uppercase;
      font-size: 8px;
      letter-spacing: 0.04em;
    }
    .amortization-table tfoot td {
      background: #F1F5F9;
      font-weight: 900;
      padding: 4px 8px;
      border-top: 2px solid #0F172A;
      color: #0F172A;
    }
    .prepayment-callout {
      background: #F5F3FF;
      border: 1px solid #C4B5FD;
      border-left: 4px solid #7C3AED;
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 9.2px;
      color: #2E1065;
      text-align: justify;
    }
    .legal-clause-title {
      font-size: 11px;
      font-weight: 800;
      color: #0F172A;
      margin-top: 8px;
      margin-bottom: 3px;
      text-transform: uppercase;
    }
    .legal-clause-text {
      font-size: 9.9px;
      color: #334155;
      text-align: justify;
      margin-bottom: 6px;
      line-height: 1.44;
    }
    .signatures-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 28px;
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1.5px solid #CBD5E1;
    }
    .sig-box {
      font-size: 10px;
      color: #1E293B;
    }
    .sig-line {
      height: 44px;
      border-bottom: 1.5px solid #0F172A;
      margin-bottom: 6px;
      display: flex;
      align-items: flex-end;
      padding-bottom: 4px;
      font-family: 'Georgia', serif;
      font-style: italic;
      font-size: 15px;
      color: #4C1D95;
    }
    .sheet-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 8.8px;
      color: #64748B;
      border-top: 1px solid #E2E8F0;
      padding-top: 5px;
    }
    @media print {
      body {
        background: #FFFFFF;
      }
      .legal-sheet {
        margin: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body>

  <!-- ======================================================================
       HOJA 1 DE 2: RESOLUCIÓN DE APROBACIÓN, RESUMEN DEL CLIENTE Y PLAN DE PAGOS *24 MESES (8% ANUAL)
       ====================================================================== -->
  <section class="legal-sheet">
    <div class="ontop-left-ribbon"></div>

    <div>
      <header class="sheet-header">
        ${getOntopHeaderLogoSvg(redLogoSrc)}
        <div style="text-align:center;">
          <div style="font-size:9px; font-weight:700; color:#64748B; letter-spacing:0.08em;">DOCUMENTO LEGAL VINCULANTE</div>
          <div style="font-size:11px; font-weight:800; color:#0F172A;">EXPEDIENTE N° ${esc(c.id || 'EXP-2026')}</div>
          <div style="font-size:9px; color:#475569;">Fecha Efectiva: ${esc(effectiveDate)}</div>
        </div>
        ${getLegalOntopStampSvg()}
      </header>

      <div class="doc-main-title">
        LOAN APPROVAL &amp; CREDIT FACILITY AGREEMENT (ACUERDO OFICIAL DE PRÉSTAMO)
      </div>

      <div class="approval-banner">
        <div>
          <strong>✔ DICTAMEN OFICIAL: SOLICITUD DE PRÉSTAMO ACEPTADA Y APROBADA</strong>
          <div style="font-size:9.5px; color:#047857;">
            Aprobado por el Comité de Crédito de OntopBank tras completar satisfactoriamente la validación financiera.
          </div>
        </div>
        <div style="text-align:right;">
          <span style="font-size:9px; color:#065F46; display:block;">CAPITAL APROBADO</span>
          <strong style="font-size:14px; color:#047857;">$${formatMoney(schedule.principal)} USD</strong>
        </div>
      </div>

      <p class="parties-paragraph">
        <strong>ONTOPBANK IC OPERATIONS LLC.</strong>, sociedad de responsabilidad limitada constituida y existente bajo las leyes del Estado de Delaware, Estados Unidos de América (<strong>"OntopBank"</strong>), en alianza con la entidad financiera asignada <strong>${esc(c.entidadFinanciera || 'Ontop Global Credit Bridge')}</strong>; y por la otra parte, <strong>${esc(fullName)}</strong>, con residencia actual en <strong>${esc(residence)}</strong>, identificado(a) con <strong>${esc(idLabel)}</strong> y correo electrónico <strong>${esc(c.email || 'N/A')}</strong> (<strong>"El Solicitante / Prestatario"</strong>), celebran el presente Acuerdo Oficial de Préstamo Financiero sujeto a las siguientes condiciones económicas verificadas:
      </p>

      <!-- Resumen Corto de la Información del Cliente y Liquidación al 8% Anual -->
      <div class="summary-grid-box">
        <div class="summary-col">
          <h4>1. Resumen Verificado del Solicitante</h4>
          <div class="summary-line"><strong>Nombre del Solicitante:</strong> ${esc(fullName)}</div>
          <div class="summary-line"><strong>Identificación Oficial:</strong> ${esc(idLabel)} (${esc(c.perfilMigratorio || 'Verificado')})</div>
          <div class="summary-line"><strong>Lugar de Residencia:</strong> ${esc(residence)}</div>
          <div class="summary-line"><strong>Lugar de Trabajo / Empresa:</strong> ${esc(workplace)}</div>
          <div class="summary-line"><strong>Funciones / Cargo:</strong> ${esc(jobFunctions)}</div>
          <div class="summary-line"><strong>Fuente de Ingresos:</strong> ${esc(incomeSource)} ($${formatMoney(c.ingresosMensuales || 0)} USD/mes)</div>
          <div class="summary-line"><strong>Score Matemático Validado:</strong> ${esc(score)} / 750 pts</div>
        </div>

        <div class="summary-col">
          <h4>2. Estructura del Préstamo y Liquidación (8% Anual · ${termM} Meses)</h4>
          <div class="summary-line"><strong>Monto Solicitado y Aprobado:</strong> <strong style="color:#0F172A;">$${formatMoney(schedule.principal)} USD</strong></div>
          <div class="summary-line"><strong>Propósito del Crédito:</strong> ${esc(c.propositoPrestamo || 'Libre Inversión / Calidad de Vida')}</div>
          <div class="summary-line"><strong>Tasa de Interés Fija:</strong> <strong>8.00% Anual (8% E.A.)</strong> sobre el valor prestado</div>
          <div class="summary-line"><strong>Interés Total (${termM} Meses):</strong> $${formatMoney(schedule.totalInterestTerm)} USD</div>
          <div class="summary-line"><strong>Cuota Fija Mensual a Pagar:</strong> <strong style="color:#047857;">$${formatMoney(schedule.monthlyInstallment)} USD / mes</strong></div>
          <div class="summary-line"><strong>Plazo de Amortización:</strong> ${termM} Meses Consecutivos (${schedule.termYears} Años)</div>
          <div class="summary-line" style="margin-top:3px; padding-top:3px; border-top:1px dashed #CBD5E1;">
            <strong>TOTAL A PAGAR EN ${termM} MESES (*${termM} MESES):</strong>
            <strong style="color:#6D28D9; font-size:10.5px;">$${formatMoney(schedule.totalPayableTerm)} USD</strong>
          </div>
        </div>
      </div>

      <!-- Tabla de Pagos Mensuales (*${termM} Meses) con el 8% de Interés Anual -->
      <div style="font-size:9.5px; font-weight:800; color:#0F172A; margin-bottom:3px; text-transform:uppercase;">
        Cronograma Oficial de Pagos Mensuales (*${termM} Meses — Capital $${formatMoney(schedule.principal)} + 8.00% Anual · Cuota Mensual $${formatMoney(schedule.monthlyInstallment)} USD)
      </div>
      ${
        is60
          ? `<table class="amortization-table" style="font-size:8px;">
        <thead>
          <tr>
            <th style="text-align:center;">Mes (1-20)</th>
            <th style="text-align:right;">Cuota Mensual</th>
            <th style="text-align:right; border-right:1.5px solid #334155;">Saldo Capital</th>
            <th style="text-align:center;">Mes (21-40)</th>
            <th style="text-align:right;">Cuota Mensual</th>
            <th style="text-align:right; border-right:1.5px solid #334155;">Saldo Capital</th>
            <th style="text-align:center;">Mes (41-60)</th>
            <th style="text-align:right;">Cuota Mensual</th>
            <th style="text-align:right;">Saldo Capital</th>
          </tr>
        </thead>
        <tbody>
          ${scheduleRowsHtml}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" style="text-align:left;">TOTAL * 60 MESES (5 AÑOS)</td>
            <td colspan="2" style="text-align:right;">Capital: $${formatMoney(schedule.principal)} USD</td>
            <td colspan="2" style="text-align:right; color:#047857;">Interés (8% EA): $${formatMoney(schedule.totalInterestTerm)} USD</td>
            <td colspan="2" style="text-align:right; color:#6D28D9; font-size:9.2px;">TOTAL: $${formatMoney(schedule.totalPayableTerm)} USD</td>
            <td style="text-align:right;">Saldo: $0.00</td>
          </tr>
        </tfoot>
      </table>`
          : `<table class="amortization-table">
        <thead>
          <tr>
            <th style="text-align:center;">Período</th>
            <th style="text-align:right;">Abono Mensual a Capital</th>
            <th style="text-align:right;">Interés Mensual (8% Anual)</th>
            <th style="text-align:right;">Monto a Pagar Mensualmente</th>
            <th style="text-align:right;">Saldo Capital Restante</th>
          </tr>
        </thead>
        <tbody>
          ${scheduleRowsHtml}
        </tbody>
        <tfoot>
          <tr>
            <td style="text-align:center;">TOTAL * 24 MESES</td>
            <td style="text-align:right;">$${formatMoney(schedule.principal)} USD</td>
            <td style="text-align:right; color:#047857;">$${formatMoney(schedule.totalInterestTerm)} USD (8% Anual)</td>
            <td style="text-align:right; color:#6D28D9; font-size:9.5px;">$${formatMoney(schedule.totalPayableTerm)} USD</td>
            <td style="text-align:right;">$0.00 USD</td>
          </tr>
        </tfoot>
      </table>`
      }

      <!-- Cláusula de Abono a Capital Anticipado -->
      <div class="prepayment-callout">
        <strong>CLÁUSULA DE ABONO A CAPITAL ANTICIPADO (SÍ ES POSIBLE ABONAR A CAPITAL SIN PENALIDAD):</strong>
        OntopBank certifica expresamente que <strong>EL SOLICITANTE SÍ PUEDE REALIZAR ABONOS EXTRAORDINARIOS A CAPITAL</strong> o pagar la totalidad del préstamo de forma anticipada en cualquier momento durante la vigencia de los ${schedule.termLabelWord}, <strong>sin ningún tipo de multa, comisión o penalidad por prepago</strong>. Todo abono adicional a la cuota mensual de <strong>$${formatMoney(schedule.monthlyInstallment)} USD</strong> se imputará directamente a reducir el saldo de capital principal, disminuyendo proporcionalmente el plazo o las cuotas restantes.
      </div>
    </div>

    <footer class="sheet-footer">
      <span>ONTOPBANK IC OPERATIONS LLC. · Delaware, United States of America · Legal Credit Division</span>
      <span>Hoja 1 de 2 · Expediente ${esc(c.id || 'EXP-2026')}</span>
    </footer>
  </section>

  <!-- ======================================================================
       HOJA 2 DE 2: CONDICIONES LEGALES, POLÍTICAS DE PRIVACIDAD DE ONTOPBANK Y FIRMAS
       ====================================================================== -->
  <section class="legal-sheet">
    <div class="ontop-left-ribbon"></div>

    <div>
      <header class="sheet-header">
        ${getOntopHeaderLogoSvg(redLogoSrc)}
        <div style="text-align:center;">
          <div style="font-size:9px; font-weight:700; color:#64748B; letter-spacing:0.08em;">TÉRMINOS LEGALES Y PRIVACIDAD</div>
          <div style="font-size:11px; font-weight:800; color:#0F172A;">TITULAR: ${esc(fullName)}</div>
          <div style="font-size:9px; color:#475569;">Residencia: ${esc(residence)}</div>
        </div>
        ${getLegalOntopStampSvg()}
      </header>

      <div class="legal-clause-title">1. Reconocimiento de las Partes, Desembolso y Modalidad de Pago (OntopBank Platform)</div>
      <p class="legal-clause-text">
        El Solicitante acepta de manera libre, voluntaria e informada las condiciones financieras aprobadas en la Hoja 1 del presente contrato por un monto principal de <strong>$${formatMoney(schedule.principal)} USD</strong>, con una tasa preferencial fija del <strong>8.00% anual</strong> sobre el valor prestado, pagadero en ${schedule.termLabelWord} iguales de <strong>$${formatMoney(schedule.monthlyInstallment)} USD</strong> para un total acumulado a los ${schedule.termLabelWord} de <strong>$${formatMoney(schedule.totalPayableTerm)} USD</strong>. Todos los desembolsos y recaudos mensuales se ejecutarán a través de los canales bancarios autorizados en la plataforma OntopBank conforme a los Términos de Servicio disponibles en <em>https://www.getontop.com/legal/terms-of-service</em>.
      </p>

      <div class="legal-clause-title">2. Políticas de Privacidad y Protección de Datos Personales de OntopBank (Personal Data Protection &amp; Privacy Policy)</div>
      <p class="legal-clause-text">
        En cumplimiento de las Leyes de Protección de Datos Financieros de los Estados Unidos (incluyendo la <em>Gramm-Leach-Bliley Act - GLBA</em>, <em>California Consumer Privacy Act - CCPA</em> y normativas del Estado de Delaware) y tratados internacionales de privacidad, <strong>ONTOPBANK IC OPERATIONS LLC.</strong> establece su Política Oficial de Privacidad aplicable al Solicitante:
      </p>
      <p class="legal-clause-text">
        <strong>(a) Definiciones Legales:</strong> <em>"Información Personal" (Personal Information)</em> significa cualquier dato financiero, migratorio, laboral, de identificación (SSN, ITIN, Pasaporte, Licencia) o bancario suministrado por <strong>${esc(fullName)}</strong> (el <em>"Titular de los Datos / Data Subject"</em>) en relación con su solicitud de préstamo. <em>"Tratamiento" (Processing)</em> comprende la recolección, validación algorítmica de Score, almacenamiento cifrado, custodia y verificación ante entidades financieras aliadas (Lenders).
      </p>
      <p class="legal-clause-text">
        <strong>(b) Compromiso de Confidencialidad y No Divulgación:</strong> OntopBank garantiza que la Información Personal del Solicitante será tratada bajo protocolos de cifrado de grado bancario (AES-256 / TLS 1.3) y <strong>jamás será vendida, alquilada ni comercializada a terceros</strong>. Únicamente se compartirá información estrictamente necesaria con la entidad fondeadora asignada (<strong>${esc(c.entidadFinanciera || 'Ontop Global Credit Bridge')}</strong>) bajo acuerdos escritos de confidencialidad y reserva bancaria igualmente estrictos.
      </p>
      <p class="legal-clause-text">
        <strong>(c) Derechos del Titular (Acceso, Rectificación y Eliminación):</strong> El Solicitante conserva en todo momento el derecho de solicitar acceso a su expediente crediticio, actualizar sus datos de residencia o empleo, y requerir la eliminación o bloqueo de sus archivos una vez extinguida la obligación crediticia, sin que su estatus migratorio o nacionalidad pueda ser utilizado para fines distintos a la evaluación técnica del presente crédito.
      </p>

      <div class="legal-clause-title">3. Confidencialidad de la Operación y Cumplimiento Normativo (FCPA, AML &amp; KYC)</div>
      <p class="legal-clause-text">
        Ambas Partes acuerdan mantener estricta reserva sobre los términos particulares de esta aprobación crediticia. El Solicitante declara bajo gravedad de juramento que los ingresos mensuales reportados (<strong>$${formatMoney(c.ingresosMensuales || 0)} USD/mes</strong> a través de <strong>${esc(incomeSource)}</strong> derivados de sus funciones como <strong>${esc(jobFunctions)}</strong> en <strong>${esc(workplace)}</strong>) provienen de actividades lícitas y que los fondos del préstamo se destinarán exclusivamente a <strong>${esc(c.propositoPrestamo || 'Calidad de Vida')}</strong>, en pleno cumplimiento de la Ley de Prácticas Corruptas en el Extranjero de EE. UU. (<em>U.S. Foreign Corrupt Practices Act - FCPA</em>) y normativas de prevención de lavado de activos (AML/KYC).
      </p>

      <div class="legal-clause-title">4. Derecho de Prepago, Abono a Capital e Integridad Contractual</div>
      <p class="legal-clause-text">
        De conformidad con la regulación federal de protección al consumidor financiero, ninguna disposición de este Acuerdo restringe el derecho del Solicitante a efectuar pagos anticipados. El Solicitante podrá abonar a capital cualquier suma adicional en cualquier fecha anterior al vencimiento de las ${termM} cuotas sin recargo alguno. Si alguna disposición del presente Acuerdo fuese declarada inválida, las disposiciones restantes continuarán en pleno vigor y efecto.
      </p>

      <div class="legal-clause-title">5. Firma Electrónica, Ley Aplicable y Jurisdicción (Electronic Signature &amp; Governing Law)</div>
      <p class="legal-clause-text">
        Las Partes acuerdan que el presente Contrato Oficial de Préstamo se ejecuta mediante tecnología de firma electrónica conforme a la ley federal <em>U.S. ESIGN Act</em> y leyes aplicables, teniendo la misma validez y fuerza vinculante que una firma manuscrita. Este Acuerdo se rige e interpreta de conformidad con las leyes del <strong>Estado de Delaware, Estados Unidos de América</strong>, sometiéndose cualquier controversia a la jurisdicción exclusiva de los tribunales ubicados en <strong>Miami-Dade County, Florida</strong>.
      </p>

      <p class="legal-clause-text" style="font-weight:700; color:#0F172A; margin-top:8px;">
        IN WITNESS WHEREOF / EN CONSTANCIA DE LO CUAL, las Partes suscriben y aceptan el presente Acuerdo Oficial de Aprobación de Préstamo en la Fecha Efectiva indicada.
      </p>

      <!-- Bloque Oficial de Firmas -->
      <div class="signatures-grid">
        <div class="sig-box">
          <div style="font-weight:800; color:#0F172A; margin-bottom:2px;">ONTOPBANK IC OPERATIONS LLC.:</div>
          <div class="sig-line">Elena Vance, Chief Credit Officer</div>
          <div><strong>Nombre:</strong> Dra. Elena Vance · Comité de Underwriting</div>
          <div><strong>Cargo:</strong> Directora de Originación y Crédito Global</div>
          <div><strong>Estado:</strong> <span style="color:#047857; font-weight:800;">APROBADO Y FIRMADO DIGITALMENTE</span></div>
        </div>

        <div class="sig-box">
          <div style="font-weight:800; color:#0F172A; margin-bottom:2px;">EL SOLICITANTE / PRESTATARIO:</div>
          <div class="sig-line">${esc(fullName)}</div>
          <div><strong>Nombre:</strong> ${esc(fullName)}</div>
          <div><strong>Identificación:</strong> ${esc(idLabel)}</div>
          <div><strong>Residencia:</strong> ${esc(residence)}</div>
        </div>
      </div>
    </div>

    <footer class="sheet-footer">
      <span>Política de Privacidad Oficial: https://www.getontop.com/legal/terms-of-service · Documento Protegido OntopBank</span>
      <span>Hoja 2 de 2 · Expediente ${esc(c.id || 'EXP-2026')}</span>
    </footer>
  </section>

</body>
</html>`;
  }

  // Convierte texto UTF-8 a escapado octal WinAnsi para PDF 1.4 (soporta tildes, ñ, $, etc.)
  function pdfEscapeWinAnsi(str) {
    const clean = String(str ?? '')
      .replace(/✔/g, '')
      .replace(/—/g, '-')
      .replace(/·/g, '-');
    let out = '';
    for (let i = 0; i < clean.length; i++) {
      const code = clean.charCodeAt(i);
      if (code === 40 || code === 41 || code === 92) {
        out += '\\' + clean[i];
      } else if (code >= 32 && code <= 126) {
        out += clean[i];
      } else if (code >= 160 && code <= 255) {
        out += '\\' + code.toString(8).padStart(3, '0');
      } else {
        out += ' ';
      }
    }
    return out;
  }

  // envuelve un párrafo largo en líneas de máximo maxChars caracteres
  function wrapTextLines(text, maxChars) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const w of words) {
      if (!current) {
        current = w;
      } else if ((current + ' ' + w).length <= maxChars) {
        current += ' ' + w;
      } else {
        lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  // Genera un archivo PDF 1.4 nativo de 2 páginas exactas (Tamaño Carta: 612 x 792 pt)
  // con el diseño original exacto (Franja lateral coral, logo ^ ontop, sello LEGAL ontop, una sola tabla *24 meses 8% y Políticas de Privacidad)
  function buildTwoPagePdfBinary(client) {
    const c = client || {};
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 10);
    const fullName = `${c.nombres || 'SOLICITANTE'} ${c.apellidos || ''}`.trim().toUpperCase();
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Estados Unidos / Internacional';
    const workplace = c.lugarTrabajo || 'Actividad Independiente / Corporativa';
    const jobFunctions = c.funcionesTrabajo || 'Profesional / Contratista';
    const incomeSource = c.fuenteIngresos || 'Cuenta bancaria EEUU';
    const score = c.scoreCredito || 650;

    // Función auxiliar que dibuja la plantilla común de cada página (franja coral izquierda + logo ^ ontop + sello LEGAL ontop)
    function drawPageChrome(pageNum, subtitleRight) {
      const ops = [];
      // 1. Franja vertical izquierda coral-rosa (gradiente escalonado)
      ops.push('0.98 0.36 0.42 rg');
      ops.push('0 396 20 396 re f');
      ops.push('0.96 0.18 0.38 rg');
      ops.push('0 0 20 396 re f');

      // 2. Isotipo Chevron "^ ontop" en la esquina superior izquierda
      ops.push('0.96 0.32 0.40 rg');
      ops.push('42 736 m 54 760 l 66 736 l 60 736 l 54 748 l 48 736 l h f');
      ops.push('BT /F2 22 Tf 0.96 0.32 0.40 rg 72 739 Td (ontop) Tj ET');
      ops.push('BT /F2 8 Tf 0.43 0.16 0.85 rg 138 743 Td (BANK CREDIT) Tj ET');

      // 3. Metadatos centrales del encabezado
      ops.push('BT /F2 8 Tf 0.39 0.45 0.55 rg 245 752 Td (DOCUMENTO LEGAL VINCULANTE) Tj ET');
      ops.push(`BT /F2 10 Tf 0.06 0.09 0.16 rg 245 740 Td (EXPEDIENTE: ${pdfEscapeWinAnsi(c.id || 'EXP-2026')}) Tj ET`);
      ops.push(`BT /F1 8 Tf 0.28 0.33 0.41 rg 245 729 Td (${pdfEscapeWinAnsi(subtitleRight)}) Tj ET`);

      // 4. Sello circular rojo "LEGAL ontop" en la esquina superior derecha
      ops.push('0.95 0.28 0.38 RG 2 w');
      ops.push('510 718 58 38 re S');
      ops.push('0.99 0.95 0.96 rg 512 720 54 34 re f');
      ops.push('BT /F2 12 Tf 0.95 0.25 0.36 rg 519 739 Td (LEGAL) Tj ET');
      ops.push('BT /F2 9 Tf 0.95 0.25 0.36 rg 525 726 Td (ontop) Tj ET');

      // Línea divisoria del header
      ops.push('0.88 0.91 0.94 RG 1 w 42 712 m 572 712 l S');

      // Pie de página
      ops.push('0.88 0.91 0.94 RG 0.8 w 42 36 m 572 36 l S');
      ops.push('BT /F1 7.5 Tf 0.40 0.45 0.54 rg 42 24 Td (ONTOPBANK IC OPERATIONS LLC. - Delaware, United States of America - Politica de Privacidad Legal) Tj ET');
      ops.push(`BT /F2 8 Tf 0.06 0.09 0.16 rg 515 24 Td (Hoja ${pageNum} de 2) Tj ET`);

      return ops;
    }

    // ========================================================================
    // CONSTRUCCIÓN DE LA HOJA 1 DE 2
    // ========================================================================
    const p1 = drawPageChrome(1, `Fecha Efectiva: ${effectiveDate}`);

    // Título principal
    p1.push('BT /F2 11.5 Tf 0.06 0.09 0.16 rg 42 694 Td (LOAN APPROVAL & CREDIT FACILITY AGREEMENT - ACUERDO OFICIAL DE PRESTAMO) Tj ET');

    // Banner verde de Solicitud Aceptada
    p1.push('0.92 0.99 0.96 rg 42 654 530 32 re f');
    p1.push('0.06 0.72 0.50 RG 1.2 w 42 654 530 32 re S');
    p1.push('BT /F2 9.5 Tf 0.02 0.37 0.27 rg 50 672 Td (DICTAMEN OFICIAL: SOLICITUD DE PRESTAMO ACEPTADA Y APROBADA) Tj ET');
    p1.push('BT /F1 8 Tf 0.02 0.47 0.34 rg 50 660 Td (Aprobado por el Comite de Credito de OntopBank tras completar la validacion financiera.) Tj ET');
    p1.push(`BT /F2 11 Tf 0.02 0.37 0.27 rg 445 666 Td ($${pdfEscapeWinAnsi(formatMoney(schedule.principal))} USD) Tj ET`);

    // Párrafo de partes contratantes
    const introText = `ONTOPBANK IC OPERATIONS LLC., sociedad bajo las leyes de Delaware, EE. UU. ("OntopBank"), junto con ${c.entidadFinanciera || 'Ontop Global Credit Bridge'}; y ${fullName}, residente en ${residence}, identificado(a) con ${idLabel} ("El Solicitante"), suscriben el presente Contrato Oficial de Prestamo aprobado bajo las siguientes condiciones:`;
    let yCursor = 638;
    for (const line of wrapTextLines(introText, 98)) {
      p1.push(`BT /F1 8.5 Tf 0.20 0.25 0.33 rg 42 ${yCursor} Td (${pdfEscapeWinAnsi(line)}) Tj ET`);
      yCursor -= 11;
    }

    // Caja de Resumen en 2 Columnas
    const boxTop = yCursor - 4;
    const boxHeight = 98;
    const boxBottom = boxTop - boxHeight;
    p1.push('0.97 0.98 0.99 rg 42 ' + boxBottom + ' 530 ' + boxHeight + ' re f');
    p1.push('0.79 0.83 0.88 RG 0.8 w 42 ' + boxBottom + ' 530 ' + boxHeight + ' re S');
    p1.push('0.79 0.83 0.88 RG 0.8 w 305 ' + boxBottom + ' m 305 ' + boxTop + ' l S');

    // Columna 1 del Resumen
    let yLeft = boxTop - 13;
    p1.push(`BT /F2 8.2 Tf 0.43 0.16 0.85 rg 50 ${yLeft} Td (1. RESUMEN VERIFICADO DEL SOLICITANTE) Tj ET`);
    yLeft -= 12;
    const leftItems = [
      `Solicitante: ${fullName.slice(0, 34)}`,
      `Identificacion: ${idLabel}`,
      `Lugar de Residencia: ${residence.slice(0, 34)}`,
      `Lugar de Trabajo: ${workplace.slice(0, 34)}`,
      `Funciones: ${jobFunctions.slice(0, 36)}`,
      `Fuente Ingresos: ${incomeSource} ($${formatMoney(c.ingresosMensuales || 0)}/m)`,
      `Score Matematico Validado: ${score} / 750 pts`
    ];
    for (const item of leftItems) {
      p1.push(`BT /F1 7.8 Tf 0.12 0.16 0.23 rg 50 ${yLeft} Td (${pdfEscapeWinAnsi(item)}) Tj ET`);
      yLeft -= 11;
    }

    // Columna 2 del Resumen (Liquidación al 8% anual * 24 o 60 meses)
    const termM = schedule.termMonths;
    let yRight = boxTop - 13;
    p1.push(`BT /F2 8.2 Tf 0.43 0.16 0.85 rg 313 ${yRight} Td (2. LIQUIDACION DEL PRESTAMO - 8% ANUAL (${termM} MESES)) Tj ET`);
    yRight -= 12;
    const rightItems = [
      `Monto Solicitado Aprobado: $${formatMoney(schedule.principal)} USD`,
      `Proposito: ${(c.propositoPrestamo || 'Calidad de Vida').slice(0, 32)}`,
      `Tasa de Interes Fija: 8.00% Anual sobre valor prestado`,
      `Interes Total (${termM} Meses): $${formatMoney(schedule.totalInterestTerm)} USD`,
      `Monto a Pagar Mensualmente: $${formatMoney(schedule.monthlyInstallment)} USD / mes`,
      `Plazo de Amortizacion: ${termM} Meses Consecutivos (${schedule.termYears} Anos)`,
      `TOTAL A PAGAR *${termM} MESES: $${formatMoney(schedule.totalPayableTerm)} USD`
    ];
    for (let idx = 0; idx < rightItems.length; idx++) {
      const font = idx === rightItems.length - 1 || idx === 4 ? '/F2' : '/F1';
      p1.push(`BT ${font} 7.8 Tf 0.06 0.09 0.16 rg 313 ${yRight} Td (${pdfEscapeWinAnsi(rightItems[idx])}) Tj ET`);
      yRight -= 11;
    }

    // Tabla única de 24 o 60 Meses
    let yTable = boxBottom - 14;
    p1.push(`BT /F2 8.2 Tf 0.06 0.09 0.16 rg 42 ${yTable} Td (CRONOGRAMA OFICIAL DE PAGOS MENSUALES (*${termM} MESES - CAPITAL + 8.00% DE INTERES ANUAL)) Tj ET`);
    yTable -= 13;

    // Cabecera de tabla
    p1.push('0.06 0.09 0.16 rg 42 ' + yTable + ' 530 12 re f');
    p1.push('BT /F2 7.2 Tf 1 1 1 rg 50 ' + (yTable + 3.5) + ' Td (PERIODO) Tj ET');
    p1.push('BT /F2 7.2 Tf 1 1 1 rg 130 ' + (yTable + 3.5) + ' Td (ABONO CAPITAL) Tj ET');
    p1.push('BT /F2 7.2 Tf 1 1 1 rg 245 ' + (yTable + 3.5) + ' Td (INTERES 8% ANUAL) Tj ET');
    p1.push('BT /F2 7.2 Tf 1 1 1 rg 360 ' + (yTable + 3.5) + ' Td (PAGO PERIODO USD) Tj ET');
    p1.push('BT /F2 7.2 Tf 1 1 1 rg 475 ' + (yTable + 3.5) + ' Td (SALDO RESTANTE) Tj ET');

    for (let idx = 0; idx < schedule.displayRows.length; idx++) {
      const r = schedule.displayRows[idx];
      yTable -= 9.5;
      if (idx % 2 === 1) {
        p1.push(`0.96 0.97 0.99 rg 42 ${yTable} 530 9.5 re f`);
      }
      p1.push(`0.88 0.91 0.94 RG 0.4 w 42 ${yTable} m 572 ${yTable} l S`);
      p1.push(`BT /F2 6.8 Tf 0.12 0.16 0.23 rg 50 ${yTable + 2.5} Td (${pdfEscapeWinAnsi(r.shortLabel)}) Tj ET`);
      p1.push(`BT /F1 6.8 Tf 0.12 0.16 0.23 rg 130 ${yTable + 2.5} Td ($${pdfEscapeWinAnsi(formatMoney(r.monthlyPrincipal))} USD) Tj ET`);
      p1.push(`BT /F1 6.8 Tf 0.02 0.47 0.34 rg 245 ${yTable + 2.5} Td ($${pdfEscapeWinAnsi(formatMoney(r.monthlyInterest))} USD) Tj ET`);
      p1.push(`BT /F2 6.8 Tf 0.06 0.09 0.16 rg 360 ${yTable + 2.5} Td ($${pdfEscapeWinAnsi(formatMoney(r.unitMonthlyInstallment))}/m) Tj ET`);
      p1.push(`BT /F1 6.8 Tf 0.28 0.33 0.41 rg 475 ${yTable + 2.5} Td ($${pdfEscapeWinAnsi(formatMoney(r.remainingPrincipal))} USD) Tj ET`);
    }

    // Fila Total * Plazo Meses
    yTable -= 13;
    p1.push(`0.93 0.95 0.98 rg 42 ${yTable} 530 13 re f`);
    p1.push(`0.06 0.09 0.16 RG 1.2 w 42 ${yTable + 13} m 572 ${yTable + 13} l S`);
    p1.push(`BT /F2 7.5 Tf 0.06 0.09 0.16 rg 50 ${yTable + 3.5} Td (TOTAL * ${termM} MESES) Tj ET`);
    p1.push(`BT /F2 7.5 Tf 0.06 0.09 0.16 rg 130 ${yTable + 3.5} Td ($${pdfEscapeWinAnsi(formatMoney(schedule.principal))} USD) Tj ET`);
    p1.push(`BT /F2 7.5 Tf 0.02 0.47 0.34 rg 245 ${yTable + 3.5} Td ($${pdfEscapeWinAnsi(formatMoney(schedule.totalInterestTerm))} USD) Tj ET`);
    p1.push(`BT /F2 8 Tf 0.43 0.16 0.85 rg 360 ${yTable + 3.5} Td ($${pdfEscapeWinAnsi(formatMoney(schedule.totalPayableTerm))} USD) Tj ET`);
    p1.push(`BT /F2 7.5 Tf 0.06 0.09 0.16 rg 475 ${yTable + 3.5} Td ($0.00 USD) Tj ET`);

    // Cláusula de Abono a Capital Anticipado
    const yCallout = yTable - 46;
    p1.push(`0.96 0.95 1.0 rg 42 ${yCallout} 530 40 re f`);
    p1.push(`0.49 0.23 0.93 RG 1 w 42 ${yCallout} 530 40 re S`);
    p1.push(`BT /F2 7.8 Tf 0.29 0.11 0.58 rg 50 ${yCallout + 28} Td (CLAUSULA DE ABONO A CAPITAL ANTICIPADO - SI ES POSIBLE ABONAR A CAPITAL SIN PENALIDAD:) Tj ET`);
    const prepayLines = wrapTextLines(
      `OntopBank certifica expresamente que EL SOLICITANTE SI PUEDE REALIZAR ABONOS EXTRAORDINARIOS A CAPITAL o cancelar anticipadamente el saldo total del prestamo en cualquier momento dentro de los ${termM} meses, sin ningun tipo de penalidad o comision por prepago, reduciendo directamente el capital e intereses.`,
      98
    );
    let yPre = yCallout + 17;
    for (const pl of prepayLines) {
      p1.push(`BT /F1 7.5 Tf 0.18 0.06 0.40 rg 50 ${yPre} Td (${pdfEscapeWinAnsi(pl)}) Tj ET`);
      yPre -= 9.5;
    }

    // ========================================================================
    // CONSTRUCCIÓN DE LA HOJA 2 DE 2 (POLÍTICAS DE PRIVACIDAD DE ONTOPBANK Y FIRMAS)
    // ========================================================================
    const p2 = drawPageChrome(2, `Titular: ${fullName.slice(0, 26)}`);

    let y2 = 692;
    const clauses = [
      {
        title: '1. MODALIDAD DE DESEMBOLSO Y PAGOS EN PLATAFORMA ONTOPBANK',
        body: `El Solicitante acepta de manera libre, voluntaria e informada las condiciones financieras aprobadas en la Hoja 1 por un monto principal de $${formatMoney(schedule.principal)} USD, con una tasa fija del 8.00% anual sobre el valor prestado, pagadero en ${termM} cuotas mensuales de $${formatMoney(schedule.monthlyInstallment)} USD para un total acumulado a los ${termM} meses (*${termM} meses) de $${formatMoney(schedule.totalPayableTerm)} USD. Todos los pagos y abonos a capital se ejecutaran a traves de los canales autorizados de OntopBank conforme a los Terminos de Servicio en https://www.getontop.com/legal/terms-of-service.`
      },
      {
        title: '2. POLITICAS DE PRIVACIDAD Y PROTECCION DE DATOS PERSONALES DE ONTOPBANK (PRIVACY POLICY)',
        body: `En cumplimiento de las Leyes de Proteccion de Datos Financieros de los Estados Unidos (Gramm-Leach-Bliley Act - GLBA, CCPA y leyes del Estado de Delaware) y estandares internacionales, ONTOPBANK IC OPERATIONS LLC. garantiza la proteccion integral de la informacion del Solicitante:`
      },
      {
        title: '2.1 DEFINICIONES Y ALCANCE DE INFORMACION PERSONAL (PERSONAL DATA PROTECTION)',
        body: `"Informacion Personal" comprende todo dato identificativo (SSN, ITIN, Pasaporte, Licencia), migratorio, laboral (${workplace} - ${jobFunctions}), lugar de residencia (${residence}) y soporte financiero (${incomeSource}) suministrado por ${fullName} ("Titular de los Datos / Data Subject"). "Tratamiento" significa cualquier operacion de validacion, calculo matematico de Score, custodia cifrada y originacion crediticia.`
      },
      {
        title: '2.2 COMPROMISO DE CONFIDENCIALIDAD, CIFRADO BANCARIO Y NO COMERCIALIZACION',
        body: `OntopBank custodia los expedientes bajo cifrado bancario AES-256 y TLS 1.3. OntopBank garantiza que jamas vendera, alquilara ni divulgara la Informacion Personal del Solicitante a terceros no autorizados. Unicamente se compartira informacion estrictamente necesaria con la entidad financiera aliada (${c.entidadFinanciera || 'Ontop Global Credit Bridge'}) bajo acuerdos escritos de reserva bancaria igualmente restrictivos.`
      },
      {
        title: '2.3 DERECHOS DEL TITULAR DE LOS DATOS (ACCESO, RECTIFICACION Y SUPRESION)',
        body: `El Solicitante conserva en todo momento el derecho de acceder a su expediente, actualizar su lugar de residencia o informacion laboral, y solicitar la supresion o bloqueo de sus archivos una vez extinguida la obligacion crediticia, garantizando un trato equitativo y libre de discriminacion por estatus migratorio o nacionalidad.`
      },
      {
        title: '3. CONFIDENCIALIDAD, PREVENCION DE LAVADO DE ACTIVOS (AML/KYC) Y LEY ANTISOBORNO (FCPA)',
        body: `El Solicitante declara que sus ingresos mensuales demostrados ($${formatMoney(c.ingresosMensuales || 0)} USD/mes via ${incomeSource}) provienen de actividades licitas y que el capital aprobado se destinara a ${c.propositoPrestamo || 'Calidad de Vida'}, en cumplimiento de la U.S. Foreign Corrupt Practices Act (FCPA) y normativas AML/KYC.`
      },
      {
        title: '4. DERECHO IRRESTRICTO DE ABONO A CAPITAL Y PREPAGO TOTAL O PARCIAL',
        body: `Ninguna disposicion de este Contrato restringe el derecho del Solicitante a realizar abonos extraordinarios a capital antes de los ${termM} meses. Todo pago anticipado se aplicara directamente al principal sin penalidad, multa ni recargo alguno.`
      },
      {
        title: '5. FIRMA ELECTRONICA, LEY APLICABLE Y JURISDICCION (DELAWARE & FLORIDA, EE. UU.)',
        body: `Las Partes acuerdan que el presente Contrato Oficial se suscribe con plena validez juridica mediante firma electronica conforme a la ley federal U.S. ESIGN Act. Este Acuerdo se rige por las leyes del Estado de Delaware, EE. UU., sometiendose cualquier controversia a la jurisdiccion exclusiva de los tribunales de Miami-Dade County, Florida.`
      }
    ];

    for (const cl of clauses) {
      p2.push(`BT /F2 8.8 Tf 0.06 0.09 0.16 rg 42 ${y2} Td (${pdfEscapeWinAnsi(cl.title)}) Tj ET`);
      y2 -= 12;
      for (const line of wrapTextLines(cl.body, 98)) {
        p2.push(`BT /F1 8.1 Tf 0.20 0.25 0.33 rg 42 ${y2} Td (${pdfEscapeWinAnsi(line)}) Tj ET`);
        y2 -= 10.5;
      }
      y2 -= 6;
    }

    // Testimonio y Bloque de Firmas en Hoja 2
    y2 -= 4;
    p2.push(`BT /F2 8.4 Tf 0.06 0.09 0.16 rg 42 ${y2} Td (IN WITNESS WHEREOF / EN CONSTANCIA DE LO CUAL, las Partes suscriben el presente Acuerdo en la Fecha Efectiva.) Tj ET`);

    const sigTop = y2 - 18;
    p2.push(`0.79 0.83 0.88 RG 1 w 42 ${sigTop} m 572 ${sigTop} l S`);

    // Firma Izquierda: OntopBank
    p2.push(`BT /F2 8.5 Tf 0.06 0.09 0.16 rg 42 ${sigTop - 16} Td (ONTOPBANK IC OPERATIONS LLC.:) Tj ET`);
    p2.push(`BT /F2 12 Tf 0.30 0.11 0.58 rg 42 ${sigTop - 38} Td (Elena Vance - Chief Credit Officer) Tj ET`);
    p2.push(`0.06 0.09 0.16 RG 1 w 42 ${sigTop - 44} m 265 ${sigTop - 44} l S`);
    p2.push(`BT /F1 8 Tf 0.12 0.16 0.23 rg 42 ${sigTop - 56} Td (Nombre: Dra. Elena Vance - Comite de Underwriting) Tj ET`);
    p2.push(`BT /F2 8 Tf 0.02 0.47 0.34 rg 42 ${sigTop - 68} Td (Estado: SOLICITUD ACEPTADA Y FIRMADA DIGITALMENTE) Tj ET`);

    // Firma Derecha: El Solicitante
    p2.push(`BT /F2 8.5 Tf 0.06 0.09 0.16 rg 315 ${sigTop - 16} Td (EL SOLICITANTE / PRESTATARIO:) Tj ET`);
    p2.push(`BT /F2 11 Tf 0.30 0.11 0.58 rg 315 ${sigTop - 38} Td (${pdfEscapeWinAnsi(fullName.slice(0, 32))}) Tj ET`);
    p2.push(`0.06 0.09 0.16 RG 1 w 315 ${sigTop - 44} m 565 ${sigTop - 44} l S`);
    p2.push(`BT /F1 8 Tf 0.12 0.16 0.23 rg 315 ${sigTop - 56} Td (Nombre: ${pdfEscapeWinAnsi(fullName.slice(0, 38))}) Tj ET`);
    p2.push(`BT /F1 8 Tf 0.12 0.16 0.23 rg 315 ${sigTop - 68} Td (ID: ${pdfEscapeWinAnsi(idLabel)} | Residencia: ${pdfEscapeWinAnsi(residence.slice(0, 24))}) Tj ET`);

    const stream1 = p1.join('\n');
    const stream2 = p2.join('\n');

    // Ensamblar objetos del documento PDF 1.4
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 7 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 8 0 R >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
      '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
      `7 0 obj\n<< /Length ${stream1.length} >>\nstream\n${stream1}\nendstream\nendobj\n`,
      `8 0 obj\n<< /Length ${stream2.length} >>\nstream\n${stream2}\nendstream\nendobj\n`
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }

    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return pdf;
  }

  // ==========================================================================
  // GENERADOR DE ACTA OFICIAL DE DESPACHO DE TARJETA CON DEPÓSITO OCULTO POR
  // SEGURIDAD, TRANSPORTADORA DE VALORES Y KIT DE BIENVENIDA (HTML / WORD / PDF)
  // Origen: OntopBank Ontop Holdings Inc. 66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos
  // ==========================================================================
  const ONTOP_HQ_OFFICIAL_ADDRESS =
    'OntopBank · Ontop Holdings Inc., 66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos';

  function buildArmoredDispatchWelcomeHtml(client, options = {}) {
    const c = client || {};
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.cardActivatedAt || c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 16).replace('T', ' ');
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Dirección de Residencia Verificada del Titular en EE. UU.';
    const cardLast4 = c.cardLast4 || '4829';
    const cardExpiry = c.cardExpiry || '08/29';
    const paymentChannelUsed = c.paymentChannelUsed || 'Canal Oficial Autorizado OntopBank';
    const guideCode = `VAL-ONTOP-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}-${cardLast4}`;
    const redLogoSrc = options.redLogoDataUrl || '/Contenido/red.jpg';

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Acta Oficial de Despacho y Transportadora de Valores - ${esc(fullName)}</title>
  <style>
    @page {
      size: letter portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif;
      background: #E2E8F0;
      color: #0F172A;
      line-height: 1.42;
      font-size: 11px;
    }
    .legal-sheet {
      position: relative;
      width: 8.5in;
      height: 11in;
      margin: 10px auto;
      background: #FFFFFF;
      padding: 0.48in 0.55in 0.42in 0.78in;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.22);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .coral-left-bar {
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      width: 7mm;
      background: linear-gradient(180deg, #FF7E70 0%, #F43F5E 50%, #BE123C 100%);
    }
    .sheet-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid #E2E8F0;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .route-box {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 12px;
    }
    .route-card {
      border: 1.5px solid #CBD5E1;
      border-radius: 10px;
      padding: 10px 12px;
      background: #F8FAFC;
    }
    .route-card.origin {
      border-left: 4px solid #6D28D9;
      background: #FAF5FF;
    }
    .route-card.destination {
      border-left: 4px solid #059669;
      background: #ECFDF5;
    }
    .route-kicker {
      font-size: 9px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: #475569;
      margin-bottom: 3px;
    }
    .route-title {
      font-size: 11.5px;
      font-weight: 800;
      color: #0F172A;
      margin-bottom: 3px;
    }
    .security-vault-banner {
      background: linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%);
      color: #FFFFFF;
      border: 2px solid #F59E0B;
      border-radius: 12px;
      padding: 12px 15px;
      margin-bottom: 12px;
    }
    .masked-amount-box {
      display: inline-block;
      background: rgba(245, 158, 11, 0.2);
      border: 1.5px dashed #FBBF24;
      color: #FDE68A;
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 13px;
      font-weight: 900;
      padding: 4px 12px;
      border-radius: 8px;
      letter-spacing: 0.08em;
    }
    .history-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
      font-size: 10px;
    }
    .history-table th {
      background: #1E293B;
      color: #FFFFFF;
      padding: 6px 8px;
      text-align: left;
      font-size: 9.2px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .history-table td {
      padding: 6px 8px;
      border-bottom: 1px solid #CBD5E1;
      color: #1E293B;
    }
    .kit-checklist {
      background: #F1F5F9;
      border: 1px solid #CBD5E1;
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 12px;
    }
    .signatures-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1.5px solid #CBD5E1;
    }
    .sig-line {
      font-family: 'Georgia', serif;
      font-style: italic;
      font-size: 15px;
      font-weight: 700;
      color: #4C1D95;
      border-bottom: 1.5px solid #0F172A;
      padding-bottom: 3px;
      margin: 10px 0 5px;
    }
    .sheet-footer {
      border-top: 1px solid #CBD5E1;
      padding-top: 6px;
      font-size: 8.8px;
      color: #64748B;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { background: #FFFFFF; }
      .legal-sheet { margin: 0; box-shadow: none; }
    }
  </style>
</head>
<body>
  <section class="legal-sheet">
    <div class="coral-left-bar"></div>
    <div>
      <header class="sheet-header">
        <div>
          ${getOntopHeaderLogoSvg(redLogoSrc)}
          <div style="font-size:9.5px; color:#475569; font-weight:600; margin-top:2px;">
            ONTOP HOLDINGS INC. · ARMORED VALUE TRANSPORT &amp; WELCOME DISPATCH DIVISION
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:9px; font-weight:800; color:#BE123C; letter-spacing:0.06em;">CERTIFICADO OFICIAL DE DESPACHO DE VALORES</div>
          <div style="font-size:12px; font-weight:900; color:#0F172A;">GUÍA DE SEGURIDAD: ${esc(guideCode)}</div>
          <div style="font-size:9.5px; color:#334155;">Expediente: <strong>${esc(c.id || 'EXP-2026')}</strong> · Fecha: ${esc(effectiveDate)}</div>
        </div>
        <div>${getLegalOntopStampSvg()}</div>
      </header>

      <h1 style="font-size:13px; font-weight:900; color:#0F172A; text-transform:uppercase; margin-bottom:8px; letter-spacing:-0.01em;">
        ACTA OFICIAL DE DESPACHO DE TARJETA TITULAR CON DEPÓSITO PROTEGIDO, CONTRATO Y PAQUETE DE BIENVENIDA VIA TRANSPORTADORA DE VALORES
      </h1>

      <p style="font-size:10.3px; color:#334155; margin-bottom:10px; text-align:justify;">
        Por medio de la presente Acta Oficial de Custodia y Despacho, <strong>ONTOPBANK · ONTOP HOLDINGS INC.</strong> certifica que el expediente crediticio perteneciente a <strong>${esc(fullName)}</strong> (identificado/a con <strong>${esc(idLabel)}</strong>) ha completado satisfactoriamente la validación de cumplimiento y pago de habilitación, pasando al estado <strong>5. CRÉDITO ACTIVADO Y EN DESEMBOLSO</strong>. En consecuencia, se ha ordenado la salida física mediante <strong>Transportadora de Valores Blindada</strong> desde nuestra sede corporativa en Miami, Florida, hasta el domicilio registrado del titular:
      </p>

      <!-- RUTA OFICIAL: ORIGEN MIAMI -> DESTINO RESIDENCIA DEL CLIENTE -->
      <div class="route-box">
        <div class="route-card origin">
          <div class="route-kicker">🏢 DIRECCIÓN OFICIAL DE ORIGEN (SEDE CENTRAL ONTOPBANK)</div>
          <div class="route-title">OntopBank · Ontop Holdings Inc.</div>
          <div style="font-size:10.2px; color:#1E293B; font-weight:700;">
            66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos
          </div>
          <div style="font-size:9.2px; color:#475569; margin-top:3px;">
            Bóveda de Emisión y Custodia Bancaria · Jurisdicción Federal EE. UU.
          </div>
        </div>

        <div class="route-card destination">
          <div class="route-kicker">📍 DIRECCIÓN DE DESTINO Y ENTREGA PERSONALIZADA (RESIDENCIA TITULAR)</div>
          <div class="route-title">${esc(fullName)}</div>
          <div style="font-size:10.5px; color:#065F46; font-weight:800;">
            ${esc(residence)}
          </div>
          <div style="font-size:9.2px; color:#047857; margin-top:3px;">
            Contacto Verificado: ${esc(c.telefono || 'Registrado')} · ${esc(c.email || '')}
          </div>
        </div>
      </div>

      <!-- PROTOCOLO DE SEGURIDAD: DEPÓSITO OCULTO HASTA ENTREGA POR TRANSPORTADORA -->
      <div class="security-vault-banner">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:6px;">
          <div>
            <div style="font-size:9px; font-weight:800; color:#FBBF24; letter-spacing:0.08em; text-transform:uppercase;">
              🔒 PROTOCOLO DE SEGURIDAD BANCARIA · CUSTODIA EN TRÁNSITO BLINDADO
            </div>
            <div style="font-size:12px; font-weight:800; color:#FFFFFF;">
              Tarjeta Titular Ontop Visa Platinum (•••• •••• •••• ${esc(cardLast4)} · EXP ${esc(cardExpiry)}) con Depósito Cargado
            </div>
          </div>
          <div class="masked-amount-box">
            DEPÓSITO EN CUSTODIA: $ •••,•••.•• USD (OCULTO POR SEGURIDAD)
          </div>
        </div>
        <p style="font-size:9.8px; color:#E2E8F0; line-height:1.4;">
          <strong>AVISO DE PRIVACIDAD DE FONDOS EN TRÁNSITO:</strong> Por estricta normativa de seguridad de la <strong>Transportadora de Valores</strong> y protección patrimonial del titular, el monto exacto del depósito incorporado en la tarjeta física viaja bajo <strong>reserva criptográfica oculta ($ •••,•••.•• USD)</strong> en el manifiesto exterior. El saldo total aprobado quedará <strong>100% liberado y disponible para ser retirado o utilizado de inmediato</strong> tan pronto el titular reciba el sobre sellado de bienvenida y firme el acta de entrega de la transportadora en su dirección de residencia (<strong>${esc(residence)}</strong>).
        </p>
      </div>

      <!-- HISTORIAL CORRESPONDIENTE DEL CLIENTE -->
      <div style="font-size:10.5px; font-weight:800; color:#0F172A; text-transform:uppercase; margin-bottom:5px;">
        📋 HISTORIAL OFICIAL Y TRAZABILIDAD DEL EXPEDIENTE (${esc(c.id || 'EXP-2026')})
      </div>
      <table class="history-table">
        <thead>
          <tr>
            <th>Etapa / Hito del Proceso</th>
            <th>Estado Verificado</th>
            <th>Detalle de Operación y Cumplimiento</th>
            <th>Registro Temporal</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. Originación y Score KYC</strong></td>
            <td><strong style="color:#059669;">✔ COMPLETADO</strong></td>
            <td>Verificación de identidad (${esc(idLabel)}) y Score Matemático aprobado (${esc(c.scoreCredito || 650)}/750).</td>
            <td>${esc(c.fechaCreacion || effectiveDate)}</td>
          </tr>
          <tr>
            <td><strong>2. Emisión Contrato Legal ${schedule.termMonths}m</strong></td>
            <td><strong style="color:#059669;">✔ FIRMADO</strong></td>
            <td>Contrato Oficial a ${schedule.termMonths} meses (8.00% EA · Cuota $${formatMoney(schedule.monthlyInstallment)}/mes) emitido.</td>
            <td>${esc(c.fechaCreacion || effectiveDate)}</td>
          </tr>
          <tr>
            <td><strong>3. Pago y Habilitación Riel</strong></td>
            <td><strong style="color:#059669;">✔ VERIFICADO</strong></td>
            <td>Confirmación de pago y activación de Tarjeta Ontop Visa Platinum (•••• ${esc(cardLast4)}) via ${esc(paymentChannelUsed)}.</td>
            <td>${esc(effectiveDate)}</td>
          </tr>
          <tr>
            <td><strong>4. Despacho Transportadora</strong></td>
            <td><strong style="color:#1D4ED8;">🚚 EN TRÁNSITO</strong></td>
            <td>Salida desde 66 W Flagler St Ste 900, Miami, FL 33130 hacia ${esc(residence)} con Depósito Oculto y Kit de Bienvenida.</td>
            <td>Guía ${esc(guideCode)}</td>
          </tr>
        </tbody>
      </table>

      <!-- CONTENIDO DEL PAQUETE DE BIENVENIDA Y PAPELEO CORRESPONDIENTE -->
      <div class="kit-checklist">
        <div style="font-size:10.2px; font-weight:800; color:#0F172A; text-transform:uppercase; margin-bottom:5px;">
          📦 DOCUMENTACIÓN Y ELEMENTOS INCLUIDOS EN LA ENTREGA DE BIENVENIDA:
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:9.8px; color:#1E293B;">
          <div>✔ <strong>1. Tarjeta Física Ontop Visa Platinum (•••• ${esc(cardLast4)}):</strong> Con chip EMV y depósito pre-cargado oculto por seguridad listo para retiro al recibir.</div>
          <div>✔ <strong>2. Contrato Oficial de Préstamo (2 Hojas):</strong> Copia física sellada del acuerdo al 8.00% anual estructurado a ${schedule.termMonths} meses.</div>
          <div>✔ <strong>3. Carta Oficial de Bienvenida OntopBank:</strong> Credenciales de activación en recepción y protocolo de retiro seguro sin restricciones.</div>
          <div>✔ <strong>4. Papeleo Legal y Certificado de Custodia:</strong> Póliza de seguro de transporte de valores desde Miami, FL hasta el domicilio del titular.</div>
        </div>
      </div>

      <!-- FIRMAS DE AUTORIZACIÓN Y RECEPCIÓN -->
      <div class="signatures-grid">
        <div>
          <div style="font-size:9.5px; font-weight:800; color:#0F172A;">DESPACHADO POR ONTOPBANK HOLDINGS INC.:</div>
          <div class="sig-line">Elena Vance — Armored Dispatch Director</div>
          <div style="font-size:9px; color:#334155;"><strong>Origen:</strong> 66 W Flagler St Ste 900, Miami, FL 33130, EE. UU.</div>
          <div style="font-size:9px; color:#059669; font-weight:700;">Estado: VALORES SELLADOS Y ENTREGADOS A TRANSPORTADORA</div>
        </div>
        <div>
          <div style="font-size:9.5px; font-weight:800; color:#0F172A;">RECEPCIÓN EN DOMICILIO DEL TITULAR (PARA RETIRO DE DEPÓSITO):</div>
          <div class="sig-line">${esc(fullName)}</div>
          <div style="font-size:9px; color:#334155;"><strong>Titular:</strong> ${esc(fullName)} (${esc(idLabel)})</div>
          <div style="font-size:9px; color:#334155;"><strong>Destino:</strong> ${esc(residence)}</div>
        </div>
      </div>
    </div>

    <footer class="sheet-footer">
      <span>OntopBank · Ontop Holdings Inc. · 66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos</span>
      <span>Acta Oficial de Despacho &amp; Bienvenida · Guía ${esc(guideCode)}</span>
    </footer>
  </section>
</body>
</html>`;
  }

  // Genera el PDF nativo 1.4 de 1 página con el Acta Oficial de Despacho de Valores, Depósito Oculto y Bienvenida
  function buildArmoredDispatchWelcomePdfBinary(client) {
    const c = client || {};
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.cardActivatedAt || c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 10);
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Residencia Verificada del Titular en EE. UU.';
    const cardLast4 = c.cardLast4 || '4829';
    const cardExpiry = c.cardExpiry || '08/29';
    const paymentChannelUsed = c.paymentChannelUsed || 'Canal Oficial Autorizado';
    const guideCode = `VAL-ONTOP-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}-${cardLast4}`;

    const ops = [];
    // Franja vertical izquierda coral-rosa
    ops.push('0.98 0.36 0.42 rg 0 396 20 396 re f');
    ops.push('0.96 0.18 0.38 rg 0 0 20 396 re f');

    // Logo superior izquierdo ^ ontop
    ops.push('0.96 0.32 0.40 rg 42 736 m 54 760 l 66 736 l 60 736 l 54 748 l 48 736 l h f');
    ops.push('BT /F2 22 Tf 0.96 0.32 0.40 rg 72 739 Td (ontop) Tj ET');
    ops.push('BT /F2 8 Tf 0.43 0.16 0.85 rg 138 743 Td (ARMORED DISPATCH) Tj ET');

    // Encabezado central
    ops.push('BT /F2 8 Tf 0.75 0.07 0.24 rg 235 752 Td (ACTA OFICIAL DE TRANSPORTADORA DE VALORES) Tj ET');
    ops.push(`BT /F2 9.5 Tf 0.06 0.09 0.16 rg 235 740 Td (GUIA: ${pdfEscapeWinAnsi(guideCode)}) Tj ET`);
    ops.push(`BT /F1 8 Tf 0.28 0.33 0.41 rg 235 729 Td (Expediente: ${pdfEscapeWinAnsi(c.id || 'EXP-2026')} | Fecha: ${pdfEscapeWinAnsi(effectiveDate)}) Tj ET`);

    // Sello LEGAL ontop derecha
    ops.push('0.95 0.28 0.38 RG 2 w 510 718 58 38 re S');
    ops.push('0.99 0.95 0.96 rg 512 720 54 34 re f');
    ops.push('BT /F2 12 Tf 0.95 0.25 0.36 rg 519 739 Td (LEGAL) Tj ET');
    ops.push('BT /F2 9 Tf 0.95 0.25 0.36 rg 525 726 Td (ontop) Tj ET');

    ops.push('0.88 0.91 0.94 RG 1 w 42 712 m 572 712 l S');

    // Título
    ops.push('BT /F2 10.2 Tf 0.06 0.09 0.16 rg 42 694 Td (CERTIFICADO DE ENVIO DE TARJETA CON DEPOSITO OCULTO, CONTRATO Y BIENVENIDA) Tj ET');

    // Párrafo introductorio
    const intro = `ONTOPBANK - ONTOP HOLDINGS INC. certifica que el credito de ${fullName} (${idLabel}) se encuentra ACTIVADO Y EN DESEMBOLSO. Se ha despachado mediante Transportadora de Valores Blindada el paquete oficial de bienvenida con la tarjeta titular, el deposito cargado (oculto por seguridad), el contrato oficial y el papeleo legal correspondiente:`;
    let y = 676;
    for (const line of wrapTextLines(intro, 96)) {
      ops.push(`BT /F1 8.4 Tf 0.20 0.25 0.33 rg 42 ${y} Td (${pdfEscapeWinAnsi(line)}) Tj ET`);
      y -= 11;
    }

    // Caja de Ruta: Origen Miami -> Destino Residencia del Cliente
    const routeTop = y - 6;
    ops.push('0.97 0.96 1.00 rg 42 ' + (routeTop - 64) + ' 258 64 re f');
    ops.push('0.43 0.16 0.85 RG 1.2 w 42 ' + (routeTop - 64) + ' 258 64 re S');
    ops.push(`BT /F2 7.8 Tf 0.43 0.16 0.85 rg 50 ${routeTop - 14} Td (DIRECCION OFICIAL DE ORIGEN - SEDE ONTOPBANK:) Tj ET`);
    ops.push(`BT /F2 9 Tf 0.06 0.09 0.16 rg 50 ${routeTop - 27} Td (OntopBank - Ontop Holdings Inc.) Tj ET`);
    ops.push(`BT /F2 8.2 Tf 0.12 0.16 0.23 rg 50 ${routeTop - 39} Td (66 W Flagler St Ste 900, Miami, FL 33130,) Tj ET`);
    ops.push(`BT /F2 8.2 Tf 0.12 0.16 0.23 rg 50 ${routeTop - 50} Td (Estados Unidos) Tj ET`);

    ops.push('0.93 0.99 0.96 rg 312 ' + (routeTop - 64) + ' 260 64 re f');
    ops.push('0.02 0.59 0.41 RG 1.2 w 312 ' + (routeTop - 64) + ' 260 64 re S');
    ops.push(`BT /F2 7.8 Tf 0.02 0.47 0.34 rg 320 ${routeTop - 14} Td (DIRECCION DE DESTINO - RESIDENCIA DEL TITULAR:) Tj ET`);
    ops.push(`BT /F2 9 Tf 0.06 0.09 0.16 rg 320 ${routeTop - 27} Td (${pdfEscapeWinAnsi(fullName.slice(0, 34))}) Tj ET`);
    const resLines = wrapTextLines(residence, 42);
    ops.push(`BT /F2 8.2 Tf 0.02 0.37 0.27 rg 320 ${routeTop - 39} Td (${pdfEscapeWinAnsi(resLines[0] || residence)}) Tj ET`);
    if (resLines[1]) {
      ops.push(`BT /F2 8.2 Tf 0.02 0.37 0.27 rg 320 ${routeTop - 50} Td (${pdfEscapeWinAnsi(resLines[1])}) Tj ET`);
    } else {
      ops.push(`BT /F1 7.8 Tf 0.20 0.25 0.33 rg 320 ${routeTop - 50} Td (Tel: ${pdfEscapeWinAnsi(c.telefono || 'Verificado')}) Tj ET`);
    }

    // Banner Oscuro de Seguridad: Depósito Oculto por Seguridad
    const vaultTop = routeTop - 78;
    ops.push('0.08 0.10 0.22 rg 42 ' + (vaultTop - 82) + ' 530 82 re f');
    ops.push('0.96 0.62 0.04 RG 1.5 w 42 ' + (vaultTop - 82) + ' 530 82 re S');
    ops.push(`BT /F2 8.5 Tf 0.98 0.75 0.14 rg 52 ${vaultTop - 16} Td (PROTOCOLO DE SEGURIDAD: TARJETA CON DEPOSITO OCULTO EN CUSTODIA DE VALORES) Tj ET`);
    ops.push(`BT /F2 9.5 Tf 1 1 1 rg 52 ${vaultTop - 31} Td (Tarjeta Ontop Visa Platinum: **** **** **** ${pdfEscapeWinAnsi(cardLast4)}  |  EXP: ${pdfEscapeWinAnsi(cardExpiry)}) Tj ET`);
    ops.push(`BT /F2 9.5 Tf 0.99 0.88 0.45 rg 52 ${vaultTop - 45} Td (MONTO DEL DEPOSITO INCORPORADO:  $ ***,***.** USD  [OCULTO POR SEGURIDAD]) Tj ET`);

    const vaultNote = `Por seguridad bancaria durante el traslado en la Transportadora de Valores desde 66 W Flagler St Ste 900, Miami, FL 33130 hasta ${residence}, el valor del deposito viaja oculto en la guia externa y queda 100% habilitado para ser retirado por el titular una vez llegue a su residencia.`;
    let vy = vaultTop - 59;
    for (const line of wrapTextLines(vaultNote, 94)) {
      ops.push(`BT /F1 7.9 Tf 0.88 0.91 0.96 rg 52 ${vy} Td (${pdfEscapeWinAnsi(line)}) Tj ET`);
      vy -= 10;
    }

    // Historial del Cliente
    let hy = vaultTop - 102;
    ops.push(`BT /F2 9.2 Tf 0.06 0.09 0.16 rg 42 ${hy} Td (HISTORIAL CORRESPONDIENTE DEL CLIENTE Y TRAZABILIDAD DEL CREDITO (${pdfEscapeWinAnsi(c.id || 'EXP-2026')})) Tj ET`);
    hy -= 14;

    const historyItems = [
      `1. ORIGINACION Y SCORE KYC: Identificacion verificada (${idLabel}) - Score Matematico aprobado: ${c.scoreCredito || 650}/750.`,
      `2. CONTRATO LEGAL EMITIDO: Acuerdo oficial a ${schedule.termMonths} meses (8.00% EA - Cuota mensual $${formatMoney(schedule.monthlyInstallment)} USD) firmado.`,
      `3. PAGO Y ACTIVACION DE CUENTA: Habilitacion confirmada (${paymentChannelUsed}). Paso a Etapa 3: Credito Activado y en Desembolso.`,
      `4. DESPACHO TRANSPORTADORA DE VALORES: Envio fisico desde Ontop Holdings Inc. (66 W Flagler St Ste 900, Miami, FL 33130) hacia ${residence}.`
    ];

    for (const item of historyItems) {
      for (const line of wrapTextLines(item, 95)) {
        ops.push(`BT /F1 8.2 Tf 0.15 0.20 0.28 rg 48 ${hy} Td (${pdfEscapeWinAnsi(line)}) Tj ET`);
        hy -= 11;
      }
      hy -= 3;
    }

    // Papeleo y Kit de Bienvenida
    hy -= 6;
    ops.push('0.95 0.97 0.99 rg 42 ' + (hy - 78) + ' 530 88 re f');
    ops.push('0.79 0.83 0.88 RG 1 w 42 ' + (hy - 78) + ' 530 88 re S');
    ops.push(`BT /F2 8.8 Tf 0.06 0.09 0.16 rg 50 ${hy - 6} Td (CONTENIDO DEL PAQUETE DE BIENVENIDA, CONTRATO Y PAPELEO CORRESPONDIENTE:) Tj ET`);
    ops.push(`BT /F1 8.1 Tf 0.12 0.16 0.23 rg 50 ${hy - 21} Td (* Tarjeta Fisica Ontop Visa Platinum (**** ${pdfEscapeWinAnsi(cardLast4)}) con el deposito cargado y oculto por seguridad.) Tj ET`);
    ops.push(`BT /F1 8.1 Tf 0.12 0.16 0.23 rg 50 ${hy - 34} Td (* Contrato Oficial de Prestamo (2 Hojas) sellado por OntopBank IC Operations LLC. y cronograma a ${schedule.termMonths} meses.) Tj ET`);
    ops.push(`BT /F1 8.1 Tf 0.12 0.16 0.23 rg 50 ${hy - 47} Td (* Carta Oficial de Bienvenida e instrucciones para retiro inmediato del deposito a la llegada del blindado.) Tj ET`);
    ops.push(`BT /F1 8.1 Tf 0.12 0.16 0.23 rg 50 ${hy - 60} Td (* Acta de Custodia y Seguro de la Transportadora de Valores desde Miami, FL 33130 hasta el domicilio.) Tj ET`);

    // Firmas
    const sigTop = hy - 96;
    ops.push(`0.79 0.83 0.88 RG 1 w 42 ${sigTop} m 572 ${sigTop} l S`);
    ops.push(`BT /F2 8.3 Tf 0.06 0.09 0.16 rg 42 ${sigTop - 15} Td (ONTOPBANK - ONTOP HOLDINGS INC. (ORIGEN MIAMI):) Tj ET`);
    ops.push(`BT /F2 11 Tf 0.30 0.11 0.58 rg 42 ${sigTop - 34} Td (Elena Vance - Armored Dispatch Director) Tj ET`);
    ops.push(`0.06 0.09 0.16 RG 1 w 42 ${sigTop - 40} m 270 ${sigTop - 40} l S`);
    ops.push(`BT /F1 7.8 Tf 0.12 0.16 0.23 rg 42 ${sigTop - 52} Td (66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos) Tj ET`);

    ops.push(`BT /F2 8.3 Tf 0.06 0.09 0.16 rg 312 ${sigTop - 15} Td (TITULAR RECEPTOR EN RESIDENCIA (DESTINO):) Tj ET`);
    ops.push(`BT /F2 10.5 Tf 0.30 0.11 0.58 rg 312 ${sigTop - 34} Td (${pdfEscapeWinAnsi(fullName.slice(0, 32))}) Tj ET`);
    ops.push(`0.06 0.09 0.16 RG 1 w 312 ${sigTop - 40} m 565 ${sigTop - 40} l S`);
    ops.push(`BT /F1 7.8 Tf 0.12 0.16 0.23 rg 312 ${sigTop - 52} Td (Entrega en: ${pdfEscapeWinAnsi(residence.slice(0, 42))}) Tj ET`);

    // Pie de página
    ops.push('0.88 0.91 0.94 RG 0.8 w 42 36 m 572 36 l S');
    ops.push('BT /F1 7.5 Tf 0.40 0.45 0.54 rg 42 24 Td (OntopBank - Ontop Holdings Inc., 66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos) Tj ET');
    ops.push(`BT /F2 8 Tf 0.06 0.09 0.16 rg 495 24 Td (Hoja Unica - Guia) Tj ET`);

    const stream = ops.join('\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
      `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    return pdf;
  }

  // ==========================================================================
  // LEY DE IMPUESTOS Y FIT (FEE) POR ENVÍO DE PRÉSTAMO A CUENTA BANCARIA (DEPÓSITO DIRECTO)
  // Calcula la retención/impuesto federal aplicable según el tramo del monto a recibir
  // ==========================================================================
  function calculateDirectDepositTaxAndFit(principalAmount) {
    const amount = Number(principalAmount) || 0;
    let bracketCode = 'TRAMO I · MICRO-LIQUIDITY';
    let taxLawName = 'U.S. Internal Revenue Code (IRC § 1441) & Federal Documentary Stamp Tax Act';
    let taxLawCitation = '26 U.S.C. § 1441 / Florida Documentary Stamp Tax Stat. § 201.08';
    let taxRatePercent = 4.5;
    let baseWireFitUsd = 45;

    if (amount > 35000) {
      bracketCode = 'TRAMO IV · HIGH-VALUE CAPITAL';
      taxLawName = 'Federal High-Value Liquidity Settlement & FATCA Compliance Tax Act (IRC § 1471)';
      taxLawCitation = '26 U.S.C. § 1471-1474 (FATCA) & Federal Reserve Fedwire Settlement Statute';
      taxRatePercent = 2.75;
      baseWireFitUsd = 85;
    } else if (amount > 15000) {
      bracketCode = 'TRAMO III · COMMERCIAL & PERSONAL TIER';
      taxLawName = 'FATCA Cross-Border & Domestic Credit Facility Withholding Act (IRC § 1442)';
      taxLawCitation = '26 U.S.C. § 1442 & FinCEN Bank Secrecy Act (BSA) 31 CFR § 1010.410';
      taxRatePercent = 3.25;
      baseWireFitUsd = 65;
    } else if (amount > 5000) {
      bracketCode = 'TRAMO II · STANDARD CREDIT TIER';
      taxLawName = 'Federal Credit Wire Excise & ACH Clearing Tax Act (IRC § 4371)';
      taxLawCitation = '26 U.S.C. § 4371 & Federal Electronic Fund Transfer Act (Regulation E - 12 CFR 1005)';
      taxRatePercent = 3.8;
      baseWireFitUsd = 55;
    }

    const calculatedTaxUsd = Math.max(90, Number(((amount * taxRatePercent) / 100).toFixed(2)));
    const totalFitAndTaxUsd = Number((calculatedTaxUsd + baseWireFitUsd).toFixed(2));

    return {
      principalAmount: amount,
      bracketCode,
      taxLawName,
      taxLawCitation,
      taxRatePercent,
      calculatedTaxUsd,
      baseWireFitUsd,
      totalFitAndTaxUsd,
      netDisbursementToAccount: amount
    };
  }

  function buildDirectDepositTaxClearanceHtml(client, options = {}) {
    const c = client || {};
    const taxInfo = calculateDirectDepositTaxAndFit(c.montoSolicitado || 10000);
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.ddLinkedAt || c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 16).replace('T', ' ');
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const accountHolder = (c.ddAccountHolder || fullName).toUpperCase();
    const bankName = c.ddBankName || 'Bank of America (Convenio Directo ACH/Wire)';
    const accountType = c.ddAccountType || 'Checking Account (Cuenta Corriente)';
    const routingNumber = c.ddRoutingNumber || 'PENDIENTE DE VINCULACIÓN';
    const accountNumber = c.ddAccountNumber || 'PENDIENTE DE VINCULACIÓN';
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Estados Unidos';
    const orderCode = `ACH-TAX-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}`;
    const redLogoSrc = options.redLogoDataUrl || '/Contenido/red.jpg';

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Orden Oficial de Depósito Directo y Liquidación de Impuestos - ${esc(fullName)}</title>
  <style>
    @page { size: letter portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif; background: #E2E8F0; color: #0F172A; line-height: 1.4; font-size: 10.8px; }
    .legal-sheet {
      position: relative; width: 8.5in; height: 11in; margin: 10px auto; background: #FFFFFF;
      padding: 0.48in 0.55in 0.42in 0.78in; box-shadow: 0 10px 30px rgba(0,0,0,0.22);
      display: flex; flex-direction: column; justify-content: space-between; overflow: hidden;
    }
    .coral-left-bar { position: absolute; top: 0; left: 0; bottom: 0; width: 7mm; background: linear-gradient(180deg, #F59E0B 0%, #E11D48 55%, #6D28D9 100%); }
    .sheet-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 12px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
    .box-card { border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 10px 12px; background: #F8FAFC; }
    .box-card.bank { border-left: 4px solid #059669; background: #ECFDF5; }
    .box-card.holder { border-left: 4px solid #6D28D9; background: #FAF5FF; }
    .kicker { font-size: 8.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: #475569; margin-bottom: 3px; }
    .tax-banner { background: linear-gradient(135deg, #1E1B4B 0%, #0F172A 100%); color: #FFFFFF; border: 2px solid #F59E0B; border-radius: 12px; padding: 13px 16px; margin-bottom: 12px; }
    .tax-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10px; }
    .tax-table th { background: #0F172A; color: #FFFFFF; padding: 6px 9px; text-align: left; font-size: 9px; text-transform: uppercase; }
    .tax-table td { padding: 7px 9px; border-bottom: 1px solid #CBD5E1; color: #1E293B; }
    .signatures-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 10px; padding-top: 10px; border-top: 1.5px solid #CBD5E1; }
    .sig-line { font-family: 'Georgia', serif; font-style: italic; font-size: 15px; font-weight: 700; color: #4C1D95; border-bottom: 1.5px solid #0F172A; padding-bottom: 3px; margin: 10px 0 5px; }
    .sheet-footer { border-top: 1px solid #CBD5E1; padding-top: 6px; font-size: 8.8px; color: #64748B; display: flex; justify-content: space-between; }
    @media print { body { background: #FFFFFF; } .legal-sheet { margin: 0; box-shadow: none; } }
  </style>
</head>
<body>
  <section class="legal-sheet">
    <div class="coral-left-bar"></div>
    <div>
      <header class="sheet-header">
        <div>
          ${getOntopHeaderLogoSvg(redLogoSrc)}
          <div style="font-size:9.2px; color:#475569; font-weight:700; margin-top:2px;">
            ONTOP HOLDINGS INC. · DIRECT DEPOSIT CLEARINGHOUSE &amp; IRS TAX COMPLIANCE DIVISION
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:9px; font-weight:800; color:#D97706; letter-spacing:0.06em;">CONVENIO BANCARIO &amp; LIQUIDACIÓN DE IMPUESTOS</div>
          <div style="font-size:12px; font-weight:900; color:#0F172A;">ORDEN: ${esc(orderCode)}</div>
          <div style="font-size:9.5px; color:#334155;">Expediente: <strong>${esc(c.id || 'EXP-2026')}</strong> · Fecha: ${esc(effectiveDate)}</div>
        </div>
        <div>${getLegalOntopStampSvg()}</div>
      </header>

      <h1 style="font-size:12.8px; font-weight:900; color:#0F172A; text-transform:uppercase; margin-bottom:8px;">
        CERTIFICADO OFICIAL DE VINCULACIÓN DE DEPÓSITO DIRECTO (ACH / FEDWIRE) Y LIQUIDACIÓN DEL FEE (FIT) E IMPUESTO FEDERAL POR ENVÍO DE PRÉSTAMO
      </h1>

      <p style="font-size:10.2px; color:#334155; margin-bottom:10px; text-align:justify;">
        <strong>ONTOPBANK · ONTOP HOLDINGS INC.</strong> (con sede oficial en <strong>66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos</strong>) certifica que el crédito aprobado de <strong>${esc(fullName)}</strong> por un monto principal de <strong>$${formatMoney(taxInfo.principalAmount)} USD</strong> se encuentra vinculado al sistema de <strong>Convenios Bancarios para Depósito Directo</strong> en la cuenta receptora detallada a continuación:
      </p>

      <div class="grid-2">
        <div class="box-card holder">
          <div class="kicker">👤 DATOS DEL TITULAR Y EXPEDIENTE ACTIVADO</div>
          <div style="font-size:11.5px; font-weight:800; color:#0F172A; margin-bottom:3px;">${esc(fullName)}</div>
          <div><strong>Identificación:</strong> ${esc(idLabel)}</div>
          <div><strong>Residencia:</strong> ${esc(residence)}</div>
          <div><strong>Tarjeta Ontop Vinculada:</strong> Visa Platinum •••• ${esc(c.cardLast4 || '4829')}</div>
          <div><strong>Monto Aprobado a Recibir:</strong> <strong style="color:#059669;">$${formatMoney(taxInfo.principalAmount)} USD</strong></div>
        </div>

        <div class="box-card bank">
          <div class="kicker">🏦 CONVENIO BANCARIO VINCULADO PARA DEPÓSITO DIRECTO</div>
          <div style="font-size:11.5px; font-weight:800; color:#065F46; margin-bottom:3px;">${esc(bankName)}</div>
          <div><strong>Nombre del Titular de la Cuenta:</strong> ${esc(accountHolder)}</div>
          <div><strong>Número de Ruta (ABA Routing):</strong> <code style="font-weight:900; color:#0F172A;">${esc(routingNumber)}</code></div>
          <div><strong>Número de Cuenta Bancaria:</strong> <code style="font-weight:900; color:#0F172A;">${esc(accountNumber)}</code></div>
          <div><strong>Modalidad:</strong> ${esc(accountType)}</div>
        </div>
      </div>

      <!-- LEY DE IMPUESTOS APLICABLE SEGÚN EL MONTO A RECIBIR -->
      <div class="tax-banner">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
          <div>
            <div style="font-size:9px; font-weight:800; color:#FBBF24; letter-spacing:0.08em; text-transform:uppercase;">
              ⚖️ LEY FEDERAL DE IMPUESTOS APLICADA (${esc(taxInfo.bracketCode)})
            </div>
            <div style="font-size:11.8px; font-weight:800; color:#FFFFFF;">
              ${esc(taxInfo.taxLawName)}
            </div>
            <div style="font-size:9.3px; color:#CBD5E1;">
              Fundamento Legal: <strong>${esc(taxInfo.taxLawCitation)}</strong>
            </div>
          </div>
          <div style="background:rgba(245,158,11,0.22); border:1.5px solid #FBBF24; padding:6px 12px; border-radius:8px; text-align:right;">
            <div style="font-size:8.5px; color:#FDE68A; font-weight:800; text-transform:uppercase;">TOTAL FIT + IMPUESTO DE ENVÍO</div>
            <div style="font-size:14px; font-weight:900; color:#FFFFFF;">$${formatMoney(taxInfo.totalFitAndTaxUsd)} USD</div>
          </div>
        </div>
        <p style="font-size:9.7px; color:#E2E8F0; line-height:1.42;">
          <strong>REQUISITO OBLIGATORIO PARA GENERAR EL DEPÓSITO DIRECTO:</strong> De conformidad con la normativa tributaria federal vigente en los Estados Unidos (<strong>${esc(taxInfo.taxLawCitation)}</strong>), toda dispersión de capital crediticio hacia una entidad bancaria mediante Depósito Directo requiere la liquidación previa del <strong>Impuesto Federal de Transferencia (${taxInfo.taxRatePercent}% sobre $${formatMoney(taxInfo.principalAmount)} USD = $${formatMoney(taxInfo.calculatedTaxUsd)} USD)</strong> más el <strong>Fit Operativo de Enrutamiento Bancario ABA/Fedwire ($${formatMoney(taxInfo.baseWireFitUsd)} USD)</strong>, para un total de <strong>$${formatMoney(taxInfo.totalFitAndTaxUsd)} USD</strong>. Una vez cubierto dicho concepto tributario, el banco receptor libera el <strong>100% del préstamo ($${formatMoney(taxInfo.principalAmount)} USD)</strong> sin deducciones adicionales.
        </p>
      </div>

      <div style="font-size:10.3px; font-weight:800; color:#0F172A; text-transform:uppercase; margin-bottom:5px;">
        📊 DESGLOSE DE LIQUIDACIÓN TRIBUTARIA Y FIT DE ENVÍO BANCARIO SEGÚN MONTO APROBADO
      </div>
      <table class="tax-table">
        <thead>
          <tr>
            <th>Concepto Financiero y Tributario</th>
            <th>Base Legal / Referencia ABA</th>
            <th style="text-align:right;">Tasa / Tarifa</th>
            <th style="text-align:right;">Valor Liquidado (USD)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. Capital Principal del Préstamo Aprobado</strong></td>
            <td>Expediente ${esc(c.id)} · Plan ${schedule.termMonths} Meses (8.00% EA · Cuota $${formatMoney(schedule.monthlyInstallment)}/m)</td>
            <td style="text-align:right;">100.00%</td>
            <td style="text-align:right; font-weight:800; color:#059669;">$${formatMoney(taxInfo.principalAmount)} USD</td>
          </tr>
          <tr>
            <td><strong>2. Impuesto Federal sobre Monto a Recibir</strong></td>
            <td>${esc(taxInfo.taxLawName)}</td>
            <td style="text-align:right; font-weight:700;">${taxInfo.taxRatePercent.toFixed(2)}%</td>
            <td style="text-align:right; font-weight:800; color:#B45309;">$${formatMoney(taxInfo.calculatedTaxUsd)} USD</td>
          </tr>
          <tr>
            <td><strong>3. Fit (Fee) por Envío Bancario Directo (ACH / Fedwire)</strong></td>
            <td>Convenio Interbancario ABA Routing #${esc(routingNumber)} → Cuenta #${esc(accountNumber)}</td>
            <td style="text-align:right;">Tarifa Fija Federal</td>
            <td style="text-align:right; font-weight:800; color:#B45309;">$${formatMoney(taxInfo.baseWireFitUsd)} USD</td>
          </tr>
          <tr style="background:#FEF3C7;">
            <td colspan="2"><strong>TOTAL FIT POR ENVÍO + IMPUESTO FEDERAL A PAGAR PARA GENERAR EL DEPÓSITO</strong></td>
            <td style="text-align:right; font-weight:800; color:#92400E;">${esc(taxInfo.bracketCode)}</td>
            <td style="text-align:right; font-size:11.5px; font-weight:900; color:#92400E;">$${formatMoney(taxInfo.totalFitAndTaxUsd)} USD</td>
          </tr>
          <tr style="background:#ECFDF5;">
            <td colspan="3"><strong>MONTO LÍQUIDO TOTAL A ACREDITAR EN LA CUENTA DE ${esc(accountHolder)} TRAS VALIDACIÓN</strong></td>
            <td style="text-align:right; font-size:12px; font-weight:900; color:#047857;">$${formatMoney(taxInfo.netDisbursementToAccount)} USD</td>
          </tr>
        </tbody>
      </table>

      <div class="signatures-grid">
        <div>
          <div style="font-size:9.3px; font-weight:800; color:#0F172A;">AUTORIZACIÓN DE CONVENIO BANCARIO ONTOPBANK:</div>
          <div class="sig-line">Elena Vance — Treasury &amp; Tax Compliance Officer</div>
          <div style="font-size:8.8px; color:#334155;">OntopBank · Ontop Holdings Inc. · 66 W Flagler St Ste 900, Miami, FL 33130</div>
          <div style="font-size:8.8px; color:#059669; font-weight:700;">Convenio de Depósito Directo Verificado</div>
        </div>
        <div>
          <div style="font-size:9.3px; font-weight:800; color:#0F172A;">TITULAR DE LA CUENTA RECEPTORA:</div>
          <div class="sig-line">${esc(accountHolder)}</div>
          <div style="font-size:8.8px; color:#334155;"><strong>Banco:</strong> ${esc(bankName)} · <strong>Ruta:</strong> ${esc(routingNumber)}</div>
          <div style="font-size:8.8px; color:#334155;"><strong>Cuenta:</strong> ${esc(accountNumber)} (${esc(idLabel)})</div>
        </div>
      </div>
    </div>

    <footer class="sheet-footer">
      <span>OntopBank · Ontop Holdings Inc., 66 W Flagler St Ste 900, Miami, FL 33130, EE. UU. · Cumplimiento IRS / FATCA</span>
      <span>Orden de Depósito Directo &amp; Liquidación Tributaria · ${esc(orderCode)}</span>
    </footer>
  </section>
</body>
</html>`;
  }

  function buildDirectDepositTaxClearancePdfBinary(client) {
    const c = client || {};
    const taxInfo = calculateDirectDepositTaxAndFit(c.montoSolicitado || 10000);
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.ddLinkedAt || c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 10);
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const accountHolder = (c.ddAccountHolder || fullName).toUpperCase();
    const bankName = c.ddBankName || 'Bank of America (Convenio Directo ACH/Wire)';
    const accountType = c.ddAccountType || 'Checking Account';
    const routingNumber = c.ddRoutingNumber || 'PENDIENTE';
    const accountNumber = c.ddAccountNumber || 'PENDIENTE';
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const orderCode = `ACH-TAX-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}`;

    const ops = [];
    ops.push('0.96 0.62 0.04 rg 0 396 20 396 re f');
    ops.push('0.96 0.18 0.38 rg 0 0 20 396 re f');

    ops.push('0.96 0.32 0.40 rg 42 736 m 54 760 l 66 736 l 60 736 l 54 748 l 48 736 l h f');
    ops.push('BT /F2 22 Tf 0.96 0.32 0.40 rg 72 739 Td (ontop) Tj ET');
    ops.push('BT /F2 8 Tf 0.43 0.16 0.85 rg 138 743 Td (DIRECT DEPOSIT & TAX) Tj ET');

    ops.push('BT /F2 8 Tf 0.85 0.47 0.02 rg 245 752 Td (CONVENIO BANCARIO Y LEY DE IMPUESTOS) Tj ET');
    ops.push(`BT /F2 9.5 Tf 0.06 0.09 0.16 rg 245 740 Td (ORDEN: ${pdfEscapeWinAnsi(orderCode)}) Tj ET`);
    ops.push(`BT /F1 8 Tf 0.28 0.33 0.41 rg 245 729 Td (Expediente: ${pdfEscapeWinAnsi(c.id || 'EXP-2026')} | Fecha: ${pdfEscapeWinAnsi(effectiveDate)}) Tj ET`);

    ops.push('0.95 0.28 0.38 RG 2 w 510 718 58 38 re S');
    ops.push('0.99 0.95 0.96 rg 512 720 54 34 re f');
    ops.push('BT /F2 12 Tf 0.95 0.25 0.36 rg 519 739 Td (LEGAL) Tj ET');
    ops.push('BT /F2 9 Tf 0.95 0.25 0.36 rg 525 726 Td (ontop) Tj ET');
    ops.push('0.88 0.91 0.94 RG 1 w 42 712 m 572 712 l S');

    ops.push('BT /F2 10.2 Tf 0.06 0.09 0.16 rg 42 694 Td (CERTIFICADO DE DEPOSITO DIRECTO BANCARIO Y LIQUIDACION DE IMPUESTO FEDERAL) Tj ET');

    const intro = `ONTOPBANK - ONTOP HOLDINGS INC. (66 W Flagler St Ste 900, Miami, FL 33130, EE. UU.) certifica que el credito activado de ${fullName} (${idLabel}) por $${formatMoney(taxInfo.principalAmount)} USD ha vinculado cuenta bancaria para Deposito Directo sujeta a la siguiente liquidacion legal de impuestos y Fit de envio:`;
    let y = 676;
    for (const line of wrapTextLines(intro, 96)) {
      ops.push(`BT /F1 8.4 Tf 0.20 0.25 0.33 rg 42 ${y} Td (${pdfEscapeWinAnsi(line)}) Tj ET`);
      y -= 11;
    }

    const boxTop = y - 6;
    ops.push('0.97 0.96 1.00 rg 42 ' + (boxTop - 68) + ' 258 68 re f');
    ops.push('0.43 0.16 0.85 RG 1.2 w 42 ' + (boxTop - 68) + ' 258 68 re S');
    ops.push(`BT /F2 7.8 Tf 0.43 0.16 0.85 rg 50 ${boxTop - 14} Td (DATOS DEL TITULAR DEL CREDITO APROBADO:) Tj ET`);
    ops.push(`BT /F2 9 Tf 0.06 0.09 0.16 rg 50 ${boxTop - 27} Td (${pdfEscapeWinAnsi(fullName.slice(0, 34))}) Tj ET`);
    ops.push(`BT /F1 8.1 Tf 0.12 0.16 0.23 rg 50 ${boxTop - 39} Td (ID: ${pdfEscapeWinAnsi(idLabel)}) Tj ET`);
    ops.push(`BT /F2 8.4 Tf 0.02 0.47 0.34 rg 50 ${boxTop - 52} Td (Monto a Recibir: $${pdfEscapeWinAnsi(formatMoney(taxInfo.principalAmount))} USD) Tj ET`);

    ops.push('0.93 0.99 0.96 rg 312 ' + (boxTop - 68) + ' 260 68 re f');
    ops.push('0.02 0.59 0.41 RG 1.2 w 312 ' + (boxTop - 68) + ' 260 68 re S');
    ops.push(`BT /F2 7.8 Tf 0.02 0.47 0.34 rg 320 ${boxTop - 14} Td (CUENTA VINCULADA PARA DEPOSITO DIRECTO:) Tj ET`);
    ops.push(`BT /F2 8.8 Tf 0.06 0.09 0.16 rg 320 ${boxTop - 26} Td (Banco: ${pdfEscapeWinAnsi(bankName.slice(0, 32))}) Tj ET`);
    ops.push(`BT /F2 8.3 Tf 0.06 0.09 0.16 rg 320 ${boxTop - 38} Td (Titular: ${pdfEscapeWinAnsi(accountHolder.slice(0, 32))}) Tj ET`);
    ops.push(`BT /F2 8.3 Tf 0.02 0.37 0.27 rg 320 ${boxTop - 50} Td (Ruta ABA: ${pdfEscapeWinAnsi(routingNumber)} | Cta: ${pdfEscapeWinAnsi(accountNumber)}) Tj ET`);
    ops.push(`BT /F1 7.6 Tf 0.20 0.25 0.33 rg 320 ${boxTop - 61} Td (Tipo: ${pdfEscapeWinAnsi(accountType)}) Tj ET`);

    const taxTop = boxTop - 82;
    ops.push('0.08 0.10 0.22 rg 42 ' + (taxTop - 86) + ' 530 86 re f');
    ops.push('0.96 0.62 0.04 RG 1.5 w 42 ' + (taxTop - 86) + ' 530 86 re S');
    ops.push(`BT /F2 8.4 Tf 0.98 0.75 0.14 rg 52 ${taxTop - 16} Td (LEY DE IMPUESTOS APLICABLE (${pdfEscapeWinAnsi(taxInfo.bracketCode)}):) Tj ET`);
    ops.push(`BT /F2 9.2 Tf 1 1 1 rg 52 ${taxTop - 30} Td (${pdfEscapeWinAnsi(taxInfo.taxLawName)}) Tj ET`);
    ops.push(`BT /F1 8 Tf 0.80 0.84 0.90 rg 52 ${taxTop - 42} Td (Estatuto Federal: ${pdfEscapeWinAnsi(taxInfo.taxLawCitation)}) Tj ET`);

    const taxNote = `Para generar el deposito directo del prestamo ($${formatMoney(taxInfo.principalAmount)} USD) al lugar bancario indicado, el titular debe cubrir el Fit de envio bancario ($${formatMoney(taxInfo.baseWireFitUsd)} USD) y el Impuesto Federal correspondiente al monto (${taxInfo.taxRatePercent}% = $${formatMoney(taxInfo.calculatedTaxUsd)} USD), por un total de $${formatMoney(taxInfo.totalFitAndTaxUsd)} USD.`;
    let ty = taxTop - 56;
    for (const line of wrapTextLines(taxNote, 94)) {
      ops.push(`BT /F1 7.9 Tf 0.99 0.91 0.65 rg 52 ${ty} Td (${pdfEscapeWinAnsi(line)}) Tj ET`);
      ty -= 10;
    }

    let hy = taxTop - 106;
    ops.push(`BT /F2 9.2 Tf 0.06 0.09 0.16 rg 42 ${hy} Td (DESGLOSE FINANCIERO Y TRIBUTARIO DE LA ORDEN DE DEPOSITO DIRECTO) Tj ET`);
    hy -= 16;

    const rows = [
      `1. CAPITAL APROBADO DEL PRESTAMO (Plan ${schedule.termMonths}m - Cuota $${formatMoney(schedule.monthlyInstallment)}/mes):   $${formatMoney(taxInfo.principalAmount)} USD`,
      `2. IMPUESTO FEDERAL APLICADO (${taxInfo.taxRatePercent.toFixed(2)}% segun ${taxInfo.bracketCode}):   $${formatMoney(taxInfo.calculatedTaxUsd)} USD`,
      `3. FIT (FEE) OPERATIVO POR ENVIO DEL PRESTAMO AL BANCO RECEPTOR (ACH / WIRE):   $${formatMoney(taxInfo.baseWireFitUsd)} USD`,
      `4. TOTAL FIT + IMPUESTOS REQUERIDOS PARA GENERAR EL DEPOSITO DIRECTO:   $${formatMoney(taxInfo.totalFitAndTaxUsd)} USD`,
      `5. MONTO NETO A DEPOSITAR EN CUENTA #${accountNumber} (RUTA ${routingNumber}):   $${formatMoney(taxInfo.netDisbursementToAccount)} USD`
    ];

    for (const r of rows) {
      ops.push(`BT /F2 8.4 Tf 0.12 0.16 0.23 rg 48 ${hy} Td (${pdfEscapeWinAnsi(r)}) Tj ET`);
      hy -= 16;
    }

    const sigTop = hy - 20;
    ops.push(`0.79 0.83 0.88 RG 1 w 42 ${sigTop} m 572 ${sigTop} l S`);
    ops.push(`BT /F2 8.3 Tf 0.06 0.09 0.16 rg 42 ${sigTop - 15} Td (ONTOPBANK - TREASURY & TAX COMPLIANCE:) Tj ET`);
    ops.push(`BT /F2 11 Tf 0.30 0.11 0.58 rg 42 ${sigTop - 34} Td (Elena Vance - Chief Tax & Treasury Officer) Tj ET`);
    ops.push(`0.06 0.09 0.16 RG 1 w 42 ${sigTop - 40} m 270 ${sigTop - 40} l S`);
    ops.push(`BT /F1 7.8 Tf 0.12 0.16 0.23 rg 42 ${sigTop - 52} Td (66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos) Tj ET`);

    ops.push(`BT /F2 8.3 Tf 0.06 0.09 0.16 rg 312 ${sigTop - 15} Td (TITULAR DE LA CUENTA BANCARIA RECEPTORA:) Tj ET`);
    ops.push(`BT /F2 10.5 Tf 0.30 0.11 0.58 rg 312 ${sigTop - 34} Td (${pdfEscapeWinAnsi(accountHolder.slice(0, 32))}) Tj ET`);
    ops.push(`0.06 0.09 0.16 RG 1 w 312 ${sigTop - 40} m 565 ${sigTop - 40} l S`);
    ops.push(`BT /F1 7.8 Tf 0.12 0.16 0.23 rg 312 ${sigTop - 52} Td (Ruta ABA: ${pdfEscapeWinAnsi(routingNumber)} | Cuenta: ${pdfEscapeWinAnsi(accountNumber)}) Tj ET`);

    ops.push('0.88 0.91 0.94 RG 0.8 w 42 36 m 572 36 l S');
    ops.push('BT /F1 7.5 Tf 0.40 0.45 0.54 rg 42 24 Td (OntopBank - Ontop Holdings Inc., 66 W Flagler St Ste 900, Miami, FL 33130, EE. UU. - IRS Tax Compliance) Tj ET');
    ops.push(`BT /F2 8 Tf 0.06 0.09 0.16 rg 495 24 Td (Orden ${pdfEscapeWinAnsi(orderCode)}) Tj ET`);

    const stream = ops.join('\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
      `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    return pdf;
  }

  // ==========================================================================
  // DOCUMENTO OFICIAL DE ENVÍO ONTOP SECCIÓN 3 (TARJETA VIRTUAL + MONTO ANEXADO + DEVOLUCIÓN + CUENTA)
  // ==========================================================================
  function buildOntopSection3ShipmentHtml(client, options = {}) {
    const c = client || {};
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.sec3ShipmentSavedAt || c.ontopSection3MovedAt || c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 16).replace('T', ' ');
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Estados Unidos';
    const cardLast4 = c.cardLast4 || '4829';
    const cardExpiry = c.cardExpiry || '08/29';

    const attachedUsd = Number(c.sec3AttachedAmountUsd ?? c.montoSolicitado ?? 0) || 0;
    const refundUsd = Number(c.sec3RefundAmountUsd ?? 0) || 0;
    const totalShipmentUsd = attachedUsd + refundUsd;
    const shipmentNotes =
      c.sec3ShipmentNotes ||
      'Envío oficial anexado dentro de la Tarjeta Virtual Ontop Visa Platinum junto con la devolución correspondiente al titular.';

    const hasBankAccount = Boolean(c.ddRoutingNumber && c.ddAccountNumber);
    const bankHolder = (c.ddAccountHolder || fullName).toUpperCase();
    const bankName = c.ddBankName || 'Pendiente de vinculación';
    const bankAccount = c.ddAccountNumber || 'Por vincular';
    const bankRouting = c.ddRoutingNumber || 'Por vincular';
    const bankType = c.ddAccountType || 'Checking Account (Cuenta Corriente)';

    const docCode = `SEC3-ENV-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}-${cardLast4}`;
    const redLogoSrc = options.redLogoDataUrl || '/Contenido/red.jpg';

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Documento Oficial de Envío Ontop Sección 3 - ${esc(fullName)}</title>
  <style>
    @page { size: letter portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif; background: #E2E8F0; color: #0F172A; line-height: 1.4; font-size: 10.8px; }
    .legal-sheet {
      position: relative; width: 8.5in; height: 11in; margin: 10px auto; background: #FFFFFF;
      padding: 0.46in 0.55in 0.40in 0.78in; box-shadow: 0 10px 30px rgba(0,0,0,0.22);
      display: flex; flex-direction: column; justify-content: space-between; overflow: hidden;
    }
    .coral-left-bar { position: absolute; top: 0; left: 0; bottom: 0; width: 7mm; background: linear-gradient(180deg, #8B5CF6 0%, #F43F5E 55%, #10B981 100%); }
    .sheet-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 12px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
    .box-card { border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 10px 12px; background: #F8FAFC; }
    .box-card.violet { border-left: 4px solid #6D28D9; background: #FAF5FF; }
    .box-card.emerald { border-left: 4px solid #059669; background: #ECFDF5; }
    .kicker { font-size: 8.8px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: #475569; margin-bottom: 3px; }
    .hero-card-banner {
      background: linear-gradient(135deg, #0F172A 0%, #1E1B4B 60%, #311042 100%);
      color: #FFFFFF; border: 2px solid #8B5CF6; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px;
    }
    .amount-pill {
      display: inline-block; background: rgba(16, 185, 129, 0.22); border: 1.5px solid #34D399;
      color: #6EE7B7; font-size: 13px; font-weight: 900; padding: 5px 12px; border-radius: 8px;
    }
    .summary-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 10px; }
    .summary-table th { background: #0F172A; color: #FFFFFF; padding: 6px 9px; text-align: left; font-size: 9px; text-transform: uppercase; }
    .summary-table td { padding: 7px 9px; border-bottom: 1px solid #CBD5E1; color: #1E293B; }
    .signatures-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 10px; padding-top: 10px; border-top: 1.5px solid #CBD5E1; }
    .sig-line { font-family: 'Georgia', serif; font-style: italic; font-size: 15px; font-weight: 700; color: #4C1D95; border-bottom: 1.5px solid #0F172A; padding-bottom: 3px; margin: 10px 0 5px; }
    .sheet-footer { border-top: 1px solid #CBD5E1; padding-top: 6px; font-size: 8.8px; color: #64748B; display: flex; justify-content: space-between; }
    @media print { body { background: #FFFFFF; } .legal-sheet { margin: 0; box-shadow: none; } }
  </style>
</head>
<body>
  <section class="legal-sheet">
    <div class="coral-left-bar"></div>
    <div>
      <header class="sheet-header">
        <div>
          ${getOntopHeaderLogoSvg(redLogoSrc)}
          <div style="font-size:9.2px; color:#475569; font-weight:700; margin-top:2px;">
            ONTOP HOLDINGS INC. · ONTOP SECCIÓN 3 · DESPACHO EN TARJETA VIRTUAL Y DEVOLUCIÓN
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:9px; font-weight:800; color:#6D28D9; letter-spacing:0.06em;">DOCUMENTO OFICIAL DE ENVÍO</div>
          <div style="font-size:12px; font-weight:900; color:#0F172A;">ORDEN: ${esc(docCode)}</div>
          <div style="font-size:9.5px; color:#334155;">Expediente: <strong>${esc(c.id || 'EXP-2026')}</strong> · Fecha: ${esc(effectiveDate)}</div>
        </div>
        <div>${getLegalOntopStampSvg()}</div>
      </header>

      <h1 style="font-size:13px; font-weight:900; color:#0F172A; text-transform:uppercase; margin-bottom:8px;">
        COMPROBANTE OFICIAL DE ENVÍO DE FONDOS EN TARJETA VIRTUAL, DEVOLUCIÓN Y VINCULACIÓN DE CUENTA (ONTOP SECCIÓN 3)
      </h1>

      <p style="font-size:10.2px; color:#334155; margin-bottom:10px; text-align:justify;">
        Por medio del presente documento, <strong>ONTOPBANK · ONTOP HOLDINGS INC.</strong> (66 W Flagler St Ste 900, Miami, FL 33130, EE. UU.) certifica que el titular <strong>${esc(fullName)}</strong> ha completado el pago correspondiente y ha sido habilitado en <strong>Ontop Sección 3</strong> para el envío de fondos anexados en su <strong>Tarjeta Virtual Ontop Visa Platinum</strong> junto con la devolución aprobada hacia su dirección y cuenta vinculada:
      </p>

      <div class="grid-2">
        <div class="box-card violet">
          <div class="kicker">👤 DATOS Y DIRECCIÓN DEL TITULAR</div>
          <div style="font-size:11.5px; font-weight:800; color:#0F172A; margin-bottom:3px;">${esc(fullName)}</div>
          <div><strong>Identificación:</strong> ${esc(idLabel)}</div>
          <div><strong>Dirección de Envío:</strong> ${esc(residence)}</div>
          <div><strong>Contacto:</strong> ${esc(c.telefono || 'N/A')} · ${esc(c.email || 'N/A')}</div>
          <div><strong>Préstamo Aprobado:</strong> $${formatMoney(schedule.principal)} USD (${schedule.termMonths} Meses)</div>
        </div>

        <div class="box-card emerald">
          <div class="kicker">🏦 CUENTA VINCULADA PARA ENVÍO DE PRÉSTAMO</div>
          <div style="font-size:11.2px; font-weight:800; color:#065F46; margin-bottom:3px;">${hasBankAccount ? esc(bankName) : 'Vinculación Bancaria Pendiente'}</div>
          <div><strong>Titular de la Cuenta:</strong> ${esc(bankHolder)}</div>
          <div><strong>Número de Cuenta:</strong> <code style="font-weight:900; color:#0F172A;">${esc(bankAccount)}</code></div>
          <div><strong>Número de Ruta (ABA):</strong> <code style="font-weight:900; color:#0F172A;">${esc(bankRouting)}</code></div>
          <div><strong>Tipo de Cuenta:</strong> ${esc(bankType)}</div>
        </div>
      </div>

      <!-- BANNER TARJETA VIRTUAL Y TOTAL ANEXADO + DEVOLUCIÓN -->
      <div class="hero-card-banner">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:8px;">
          <div>
            <div style="font-size:9px; font-weight:800; color:#C4B5FD; letter-spacing:0.08em; text-transform:uppercase;">
              💳 TARJETA VIRTUAL ONTOP VISA PLATINUM · ENVÍO CON DEVOLUCIÓN
            </div>
            <div style="font-size:13px; font-weight:900; color:#FFFFFF; letter-spacing:0.06em; margin-top:2px;">
              •••• &nbsp;•••• &nbsp;•••• &nbsp;${esc(cardLast4)} &nbsp;&nbsp;|&nbsp;&nbsp; EXP: ${esc(cardExpiry)}
            </div>
          </div>
          <div class="amount-pill">
            TOTAL ENVÍO: $${formatMoney(totalShipmentUsd)} USD
          </div>
        </div>
        <p style="font-size:9.8px; color:#E2E8F0; line-height:1.42;">
          <strong>DETALLE DEL ENVÍO:</strong> ${esc(shipmentNotes)}
        </p>
      </div>

      <!-- DESGLOSE DE MONTOS PERSONALIZADOS -->
      <div style="font-size:10.3px; font-weight:800; color:#0F172A; text-transform:uppercase; margin-bottom:5px;">
        📊 DESGLOSE DE ENVÍO ANEXADO EN TARJETA VIRTUAL Y DEVOLUCIÓN
      </div>
      <table class="summary-table">
        <thead>
          <tr>
            <th>Concepto del Envío en Ontop Sección 3</th>
            <th>Destino / Medio de Acreditación</th>
            <th style="text-align:right;">Monto (USD)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. Dinero Anexado dentro de la Tarjeta Virtual</strong></td>
            <td>Ontop Visa Platinum •••• ${esc(cardLast4)} (Titular: ${esc(fullName)})</td>
            <td style="text-align:right; font-weight:800; color:#0F172A;">$${formatMoney(attachedUsd)} USD</td>
          </tr>
          <tr>
            <td><strong>2. Devolución Incluida en el Envío</strong></td>
            <td>Reintegro anexado al envío hacia ${esc(residence)}</td>
            <td style="text-align:right; font-weight:800; color:#6D28D9;">$${formatMoney(refundUsd)} USD</td>
          </tr>
          <tr style="background:#ECFDF5;">
            <td colspan="2"><strong>TOTAL A ENVIAR (DINERO ANEXADO EN TARJETA + DEVOLUCIÓN)</strong></td>
            <td style="text-align:right; font-size:12px; font-weight:900; color:#047857;">$${formatMoney(totalShipmentUsd)} USD</td>
          </tr>
        </tbody>
      </table>

      <div class="signatures-grid">
        <div>
          <div style="font-size:9.3px; font-weight:800; color:#0F172A;">AUTORIZACIÓN DE ENVÍO · ONTOPBANK HOLDINGS INC.:</div>
          <div class="sig-line">Elena Vance — Ontop Section 3 Operations</div>
          <div style="font-size:8.8px; color:#334155;">OntopBank · Ontop Holdings Inc. · 66 W Flagler St Ste 900, Miami, FL 33130</div>
          <div style="font-size:8.8px; color:#059669; font-weight:700;">Envío Autorizado con Tarjeta Virtual y Devolución</div>
        </div>
        <div>
          <div style="font-size:9.3px; font-weight:800; color:#0F172A;">TITULAR RECEPTOR VERIFICADO:</div>
          <div class="sig-line">${esc(fullName)}</div>
          <div style="font-size:8.8px; color:#334155;"><strong>Dirección:</strong> ${esc(residence)}</div>
          <div style="font-size:8.8px; color:#334155;"><strong>Tarjeta:</strong> Ontop Visa Platinum •••• ${esc(cardLast4)}</div>
        </div>
      </div>
    </div>

    <footer class="sheet-footer">
      <span>OntopBank · Ontop Holdings Inc., 66 W Flagler St Ste 900, Miami, FL 33130, EE. UU. · Ontop Sección 3</span>
      <span>Documento Oficial de Envío · ${esc(docCode)}</span>
    </footer>
  </section>
</body>
</html>`;
  }

  function buildOntopSection3ShipmentPdfBinary(client) {
    const c = client || {};
    const effectiveDate = c.sec3ShipmentSavedAt || c.ontopSection3MovedAt || c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 10);
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Estados Unidos';
    const cardLast4 = c.cardLast4 || '4829';
    const attachedUsd = Number(c.sec3AttachedAmountUsd ?? c.montoSolicitado ?? 0) || 0;
    const refundUsd = Number(c.sec3RefundAmountUsd ?? 0) || 0;
    const totalShipmentUsd = attachedUsd + refundUsd;
    const bankHolder = (c.ddAccountHolder || fullName).toUpperCase();
    const bankAccount = c.ddAccountNumber || 'Por vincular';
    const bankRouting = c.ddRoutingNumber || 'Por vincular';
    const docCode = `SEC3-ENV-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}-${cardLast4}`;

    const ops = [];
    ops.push('0.55 0.36 0.96 rg 0 396 20 396 re f');
    ops.push('0.06 0.72 0.50 rg 0 0 20 396 re f');
    ops.push('0.96 0.32 0.40 rg 42 736 m 54 760 l 66 736 l 60 736 l 54 748 l 48 736 l h f');
    ops.push('BT /F2 22 Tf 0.96 0.32 0.40 rg 72 739 Td (ontop) Tj ET');
    ops.push('BT /F2 8 Tf 0.43 0.16 0.85 rg 138 743 Td (SECCION 3 ENVIO) Tj ET');
    ops.push(`BT /F2 9.5 Tf 0.06 0.09 0.16 rg 245 740 Td (ORDEN: ${pdfEscapeWinAnsi(docCode)}) Tj ET`);
    ops.push(`BT /F1 8 Tf 0.28 0.33 0.41 rg 245 729 Td (Expediente: ${pdfEscapeWinAnsi(c.id || 'EXP-2026')} | Fecha: ${pdfEscapeWinAnsi(effectiveDate)}) Tj ET`);
    ops.push('0.95 0.28 0.38 RG 2 w 510 718 58 38 re S');
    ops.push('BT /F2 12 Tf 0.95 0.25 0.36 rg 519 739 Td (LEGAL) Tj ET');
    ops.push('BT /F2 9 Tf 0.95 0.25 0.36 rg 525 726 Td (ontop) Tj ET');
    ops.push('0.88 0.91 0.94 RG 1 w 42 712 m 572 712 l S');
    ops.push('BT /F2 10.5 Tf 0.06 0.09 0.16 rg 42 694 Td (DOCUMENTO OFICIAL DE ENVIO EN TARJETA VIRTUAL Y DEVOLUCION (ONTOP SECCION 3)) Tj ET');
    ops.push(`BT /F1 8.5 Tf 0.20 0.25 0.33 rg 42 674 Td (Titular: ${pdfEscapeWinAnsi(fullName)} | ID: ${pdfEscapeWinAnsi(idLabel)}) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 0.20 0.25 0.33 rg 42 660 Td (Direccion de Envio: ${pdfEscapeWinAnsi(residence)}) Tj ET`);
    ops.push(`BT /F2 9 Tf 0.06 0.09 0.16 rg 42 638 Td (Tarjeta Virtual: Ontop Visa Platinum **** ${pdfEscapeWinAnsi(cardLast4)}) Tj ET`);
    ops.push(`BT /F2 9 Tf 0.06 0.09 0.16 rg 42 622 Td (Monto Anexado en Tarjeta: $${pdfEscapeWinAnsi(formatMoney(attachedUsd))} USD) Tj ET`);
    ops.push(`BT /F2 9 Tf 0.43 0.16 0.85 rg 42 606 Td (Monto de Devolucion: $${pdfEscapeWinAnsi(formatMoney(refundUsd))} USD) Tj ET`);
    ops.push(`BT /F2 10 Tf 0.02 0.47 0.34 rg 42 588 Td (TOTAL ENVIO CON DEVOLUCION: $${pdfEscapeWinAnsi(formatMoney(totalShipmentUsd))} USD) Tj ET`);
    ops.push(`BT /F2 8.5 Tf 0.06 0.09 0.16 rg 42 560 Td (Cuenta Vinculada: Titular ${pdfEscapeWinAnsi(bankHolder)} | Cuenta ${pdfEscapeWinAnsi(bankAccount)} | Ruta ${pdfEscapeWinAnsi(bankRouting)}) Tj ET`);

    const stream = ops.join('\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
      `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    return pdf;
  }

  // ==========================================================================
  // DOCUMENTO FINAL DE EJECUCIÓN DE ENVÍO Y TRÁMITE 24 HORAS (TARJETA ONTOP + PROCESO BANCARIO)
  // ==========================================================================
  function buildOntopSection3ExecutionHtml(client, options = {}) {
    const c = client || {};
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.sec3ExecutedAt || c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 16).replace('T', ' ');
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Estados Unidos';
    const cardLast4 = c.cardLast4 || '4829';
    const cardExpiry = c.cardExpiry || '08/29';

    const attachedUsd = Number(c.sec3AttachedAmountUsd ?? c.montoSolicitado ?? 0) || 0;
    const refundUsd = Number(c.sec3RefundAmountUsd ?? 0) || 0;
    const totalCardUsd = attachedUsd + refundUsd;
    const bankProcessUsd = Number(c.sec3BankProcessAmountUsd ?? c.montoSolicitado ?? 0) || 0;
    const grandTotalDispatchedUsd = totalCardUsd + bankProcessUsd;

    const shipmentNotes =
      c.sec3ShipmentNotes ||
      'Envío oficial del préstamo y devolución anexada en Tarjeta Virtual Ontop.';
    const bankHolder = (c.ddAccountHolder || fullName).toUpperCase();
    const bankName = c.ddBankName || 'Entidad Bancaria Vinculada';
    const bankAccount = c.ddAccountNumber || 'Por vincular';
    const bankRouting = c.ddRoutingNumber || 'Por vincular';
    const bankType = c.ddAccountType || 'Checking Account (Cuenta Corriente)';
    const orderCode = `TRAMITE24H-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}-${cardLast4}`;
    const redLogoSrc = options.redLogoDataUrl || '/Contenido/red.jpg';

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Orden Oficial de Envío y Trámite 24 Horas - ${esc(fullName)}</title>
  <style>
    @page { size: letter portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif; background: #E2E8F0; color: #0F172A; line-height: 1.4; font-size: 10.6px; }
    .legal-sheet {
      position: relative; width: 8.5in; height: 11in; margin: 10px auto; background: #FFFFFF;
      padding: 0.44in 0.55in 0.38in 0.78in; box-shadow: 0 10px 30px rgba(0,0,0,0.22);
      display: flex; flex-direction: column; justify-content: space-between; overflow: hidden;
    }
    .coral-left-bar { position: absolute; top: 0; left: 0; bottom: 0; width: 7mm; background: linear-gradient(180deg, #10B981 0%, #6D28D9 55%, #F43F5E 100%); }
    .sheet-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 10px; }
    .status-banner-24h {
      background: linear-gradient(135deg, #064E3B 0%, #0F172A 100%);
      color: #FFFFFF; border: 2px solid #10B981; border-radius: 12px; padding: 12px 15px; margin-bottom: 11px;
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
    }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 11px; }
    .box-card { border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 10px 12px; background: #F8FAFC; }
    .box-card.violet { border-left: 4px solid #6D28D9; background: #FAF5FF; }
    .box-card.emerald { border-left: 4px solid #059669; background: #ECFDF5; }
    .kicker { font-size: 8.7px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 3px; }
    .exec-table { width: 100%; border-collapse: collapse; margin-bottom: 11px; font-size: 9.8px; }
    .exec-table th { background: #0F172A; color: #FFFFFF; padding: 6px 9px; text-align: left; font-size: 8.8px; text-transform: uppercase; }
    .exec-table td { padding: 7px 9px; border-bottom: 1px solid #CBD5E1; color: #1E293B; }
    .signatures-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 8px; padding-top: 10px; border-top: 1.5px solid #CBD5E1; }
    .sig-line { font-family: 'Georgia', serif; font-style: italic; font-size: 15px; font-weight: 700; color: #4C1D95; border-bottom: 1.5px solid #0F172A; padding-bottom: 3px; margin: 10px 0 5px; }
    .sheet-footer { border-top: 1px solid #CBD5E1; padding-top: 6px; font-size: 8.8px; color: #64748B; display: flex; justify-content: space-between; }
    @media print { body { background: #FFFFFF; } .legal-sheet { margin: 0; box-shadow: none; } }
  </style>
</head>
<body>
  <section class="legal-sheet">
    <div class="coral-left-bar"></div>
    <div>
      <header class="sheet-header">
        <div>
          ${getOntopHeaderLogoSvg(redLogoSrc)}
          <div style="font-size:9px; color:#475569; font-weight:700; margin-top:2px;">
            ONTOP HOLDINGS INC. · ONTOP SECCIÓN 3 · EJECUCIÓN DE ENVÍO Y TRÁMITE 24 HORAS
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:9px; font-weight:800; color:#059669; letter-spacing:0.06em;">TRÁMITE DE DESEMBOLSO 24 HORAS</div>
          <div style="font-size:11.5px; font-weight:900; color:#0F172A;">ORDEN: ${esc(orderCode)}</div>
          <div style="font-size:9.3px; color:#334155;">Expediente: <strong>${esc(c.id || 'EXP-2026')}</strong> · Ejecutado: ${esc(effectiveDate)}</div>
        </div>
        <div>${getLegalOntopStampSvg()}</div>
      </header>

      <h1 style="font-size:12.8px; font-weight:900; color:#0F172A; text-transform:uppercase; margin-bottom:8px;">
        ORDEN OFICIAL DE ENVÍO DEL PRÉSTAMO POR TARJETA ONTOP Y TRÁMITE DE PAGO EN 24 HORAS POR PROCESO BANCARIO
      </h1>

      <div class="status-banner-24h">
        <div>
          <div style="font-size:9px; font-weight:800; color:#6EE7B7; letter-spacing:0.08em; text-transform:uppercase;">
            ⏱️ ESTADO DEL TRÁMITE: EN EJECUCIÓN · VISUALIZACIÓN DE PAGO EN 24 HORAS
          </div>
          <div style="font-size:12.2px; font-weight:900; color:#FFFFFF; margin-top:2px;">
            Titular: ${esc(fullName)} (${esc(idLabel)}) · Préstamo Aprobado: $${formatMoney(schedule.principal)} USD
          </div>
          <div style="font-size:9.5px; color:#D1FAE5; margin-top:2px;">
            Dirección: ${esc(residence)} · Tel: ${esc(c.telefono || 'N/A')}
          </div>
        </div>
        <div style="background:rgba(16,185,129,0.22); border:1.5px solid #34D399; border-radius:9px; padding:7px 12px; text-align:right; flex-shrink:0;">
          <div style="font-size:8.5px; font-weight:800; color:#A7F3D0; text-transform:uppercase;">VENTANA DE PAGO</div>
          <div style="font-size:15px; font-weight:900; color:#FFFFFF;">24 HORAS</div>
        </div>
      </div>

      <!-- DOS BLOQUES CLAROS: 1. TARJETA ONTOP y 2. PROCESO 24 HORAS -->
      <div class="grid-2">
        <div class="box-card violet">
          <div class="kicker">💳 1. ENVÍO DEL PRÉSTAMO POR MEDIO DE LA TARJETA ONTOP</div>
          <div style="font-size:11px; font-weight:800; color:#4C1D95; margin-bottom:4px;">Ontop Visa Platinum · •••• •••• •••• ${esc(cardLast4)} (EXP ${esc(cardExpiry)})</div>
          <div><strong>Monto Anexado en Tarjeta Ontop:</strong> <strong style="color:#0F172A;">$${formatMoney(attachedUsd)} USD</strong></div>
          <div><strong>Devolución Incluida en Tarjeta:</strong> <strong style="color:#6D28D9;">$${formatMoney(refundUsd)} USD</strong></div>
          <div><strong>Total Enviado en Tarjeta Ontop:</strong> <strong style="color:#047857;">$${formatMoney(totalCardUsd)} USD</strong></div>
          <div style="font-size:9.3px; color:#475569; margin-top:4px;"><strong>Detalle:</strong> ${esc(shipmentNotes)}</div>
        </div>

        <div class="box-card emerald">
          <div class="kicker">🏦 2. MONTO ENVIADO POR EL PROCESO (TRÁMITE VISUALIZADO EN 24 HORAS)</div>
          <div style="font-size:11px; font-weight:800; color:#065F46; margin-bottom:4px;">${esc(bankName)}</div>
          <div><strong>Monto Enviado por Proceso (24h):</strong> <strong style="color:#047857; font-size:11.5px;">$${formatMoney(bankProcessUsd)} USD</strong></div>
          <div><strong>Titular de la Cuenta:</strong> ${esc(bankHolder)}</div>
          <div><strong>Número de Cuenta:</strong> <code style="font-weight:900; color:#0F172A;">${esc(bankAccount)}</code></div>
          <div><strong>Número de Ruta (ABA):</strong> <code style="font-weight:900; color:#0F172A;">${esc(bankRouting)}</code> (${esc(bankType)})</div>
        </div>
      </div>

      <div style="font-size:10.2px; font-weight:800; color:#0F172A; text-transform:uppercase; margin-bottom:5px;">
        📊 RESUMEN INTEGRAL DEL ENVÍO EJECUTADO Y VISUALIZACIÓN DEL PAGO EN 24 HORAS
      </div>
      <table class="exec-table">
        <thead>
          <tr>
            <th>Concepto / Canal de Envío</th>
            <th>Destino / Información Verificada</th>
            <th>Plazo de Visualización</th>
            <th style="text-align:right;">Monto Enviado (USD)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1A. Envío del Préstamo en Tarjeta Ontop</strong></td>
            <td>Tarjeta Ontop Visa Platinum •••• ${esc(cardLast4)} (Dirección: ${esc(residence)})</td>
            <td><strong>Inmediato / En Tarjeta</strong></td>
            <td style="text-align:right; font-weight:800;">$${formatMoney(attachedUsd)} USD</td>
          </tr>
          <tr>
            <td><strong>1B. Devolución Anexada en Tarjeta Ontop</strong></td>
            <td>Reintegro incorporado en la Tarjeta Ontop del Titular</td>
            <td><strong>Inmediato / Con Tarjeta</strong></td>
            <td style="text-align:right; font-weight:800; color:#6D28D9;">$${formatMoney(refundUsd)} USD</td>
          </tr>
          <tr>
            <td><strong>2. Envío por Proceso Bancario (Depósito Directo)</strong></td>
            <td>${esc(bankName)} · Titular: ${esc(bankHolder)} · Cta: ${esc(bankAccount)} · Ruta: ${esc(bankRouting)}</td>
            <td><strong style="color:#047857;">Trámite 24 Horas</strong></td>
            <td style="text-align:right; font-weight:900; color:#047857;">$${formatMoney(bankProcessUsd)} USD</td>
          </tr>
          <tr style="background:#ECFDF5;">
            <td colspan="3"><strong>TOTAL GENERAL ENVIADO EN LA OPERACIÓN (TARJETA ONTOP + PROCESO BANCARIO 24H)</strong></td>
            <td style="text-align:right; font-size:11.5px; font-weight:900; color:#047857;">$${formatMoney(grandTotalDispatchedUsd)} USD</td>
          </tr>
        </tbody>
      </table>

      <div style="background:#F8FAFC; border:1px solid #CBD5E1; border-left:4px solid #10B981; border-radius:8px; padding:9px 12px; font-size:9.6px; color:#1E293B; margin-bottom:8px;">
        <strong>CONFIRMACIÓN DE TRÁMITE 24 HORAS:</strong> Se deja constancia de que toda la documentación y pagos previos se encuentran al día. El monto enviado por medio de la <strong>Tarjeta Ontop ($${formatMoney(totalCardUsd)} USD)</strong> y el monto enviado por el <strong>proceso bancario ($${formatMoney(bankProcessUsd)} USD)</strong> han sido despachados, quedando este último habilitado para ser <strong>visualizado en el trámite de 24 horas</strong> en la cuenta bancaria del titular (${esc(bankHolder)}).
      </div>

      <div class="signatures-grid">
        <div>
          <div style="font-size:9.2px; font-weight:800; color:#0F172A;">EJECUCIÓN AUTORIZADA · ONTOPBANK HOLDINGS INC.:</div>
          <div class="sig-line">Elena Vance — Disbursement &amp; 24h Clearing Officer</div>
          <div style="font-size:8.7px; color:#334155;">66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos</div>
        </div>
        <div>
          <div style="font-size:9.2px; font-weight:800; color:#0F172A;">TITULAR BENEFICIARIO DEL ENVÍO:</div>
          <div class="sig-line">${esc(fullName)}</div>
          <div style="font-size:8.7px; color:#334155;">Tarjeta Ontop •••• ${esc(cardLast4)} · Cta: ${esc(bankAccount)} · Ruta: ${esc(bankRouting)}</div>
        </div>
      </div>
    </div>

    <footer class="sheet-footer">
      <span>OntopBank · Ontop Holdings Inc., 66 W Flagler St Ste 900, Miami, FL 33130, EE. UU. · Ontop Sección 3</span>
      <span>Orden de Envío &amp; Trámite 24 Horas · ${esc(orderCode)}</span>
    </footer>
  </section>
</body>
</html>`;
  }

  function buildOntopSection3ExecutionPdfBinary(client) {
    const c = client || {};
    const schedule = calculateLoanSchedule8Percent(c.montoSolicitado || 10000);
    const effectiveDate = c.sec3ExecutedAt || c.fechaActualizacion || c.fechaCreacion || new Date().toISOString().slice(0, 10);
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const cardLast4 = c.cardLast4 || '4829';
    const attachedUsd = Number(c.sec3AttachedAmountUsd ?? c.montoSolicitado ?? 0) || 0;
    const refundUsd = Number(c.sec3RefundAmountUsd ?? 0) || 0;
    const totalCardUsd = attachedUsd + refundUsd;
    const bankProcessUsd = Number(c.sec3BankProcessAmountUsd ?? c.montoSolicitado ?? 0) || 0;
    const bankHolder = (c.ddAccountHolder || fullName).toUpperCase();
    const bankAccount = c.ddAccountNumber || 'Por vincular';
    const bankRouting = c.ddRoutingNumber || 'Por vincular';
    const orderCode = `TRAMITE24H-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}-${cardLast4}`;

    const ops = [];
    ops.push('0.06 0.72 0.50 rg 0 396 20 396 re f');
    ops.push('0.43 0.16 0.85 rg 0 0 20 396 re f');
    ops.push('0.96 0.32 0.40 rg 42 736 m 54 760 l 66 736 l 60 736 l 54 748 l 48 736 l h f');
    ops.push('BT /F2 22 Tf 0.96 0.32 0.40 rg 72 739 Td (ontop) Tj ET');
    ops.push('BT /F2 8 Tf 0.02 0.47 0.34 rg 138 743 Td (TRAMITE 24 HORAS) Tj ET');
    ops.push(`BT /F2 9.5 Tf 0.06 0.09 0.16 rg 245 740 Td (ORDEN: ${pdfEscapeWinAnsi(orderCode)}) Tj ET`);
    ops.push(`BT /F1 8 Tf 0.28 0.33 0.41 rg 245 729 Td (Expediente: ${pdfEscapeWinAnsi(c.id || 'EXP-2026')} | Fecha: ${pdfEscapeWinAnsi(effectiveDate)}) Tj ET`);
    ops.push('0.88 0.91 0.94 RG 1 w 42 712 m 572 712 l S');
    ops.push('BT /F2 10.5 Tf 0.06 0.09 0.16 rg 42 694 Td (ORDEN DE ENVIO POR TARJETA ONTOP Y TRAMITE DE PAGO EN 24 HORAS) Tj ET');
    ops.push(`BT /F1 8.5 Tf 0.20 0.25 0.33 rg 42 674 Td (Titular: ${pdfEscapeWinAnsi(fullName)} | Prestamo Aprobado: $${pdfEscapeWinAnsi(formatMoney(schedule.principal))} USD) Tj ET`);
    ops.push(`BT /F2 9 Tf 0.43 0.16 0.85 rg 42 650 Td (1. ENVIO POR TARJETA ONTOP **** ${pdfEscapeWinAnsi(cardLast4)}: Anexado $${pdfEscapeWinAnsi(formatMoney(attachedUsd))} + Devolucion $${pdfEscapeWinAnsi(formatMoney(refundUsd))} = $${pdfEscapeWinAnsi(formatMoney(totalCardUsd))} USD) Tj ET`);
    ops.push(`BT /F2 9 Tf 0.02 0.47 0.34 rg 42 628 Td (2. MONTO ENVIADO POR PROCESO (VISUALIZADO EN TRAMITE 24 HORAS): $${pdfEscapeWinAnsi(formatMoney(bankProcessUsd))} USD) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 0.12 0.16 0.23 rg 42 610 Td (Cuenta: ${pdfEscapeWinAnsi(bankAccount)} | Ruta ABA: ${pdfEscapeWinAnsi(bankRouting)} | Titular: ${pdfEscapeWinAnsi(bankHolder)}) Tj ET`);

    const stream = ops.join('\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
      `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    return pdf;
  }

  function buildIndemnizacionResolutionHtml(client, options = {}) {
    const c = client || {};
    const effectiveDate =
      c.indemUpdatedAt ||
      c.indemStartedAt ||
      c.fechaActualizacion ||
      c.fechaCreacion ||
      new Date().toISOString().slice(0, 10);
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const idLabel = `${c.tipoId || 'ID'}: ${c.numeroId || 'N/A'}`;
    const residence = c.residencia || 'Estados Unidos';

    const loanRefundUsd = Number(c.indemLoanRefundUsd ?? c.montoSolicitado ?? 0) || 0;
    const defaultShipments =
      (Number(c.sec3AttachedAmountUsd || 0) || 0) + (Number(c.sec3RefundAmountUsd || 0) || 0);
    const shipmentsRefundUsd = Number(c.indemShipmentsRefundUsd ?? defaultShipments) || 0;
    const compensationUsd = Number(c.indemCompensationUsd ?? 30000) || 0;
    const totalRefundUsd = loanRefundUsd + shipmentsRefundUsd + compensationUsd;
    const processingFeeUsd = Number(c.indemProcessingFeeUsd ?? 890) || 0;
    const taxInfo = calculateDirectDepositTaxAndFit(loanRefundUsd);
    const irsTaxUsd = Number(c.indemIrsTaxUsd ?? taxInfo.calculatedTaxUsd) || 0;
    const totalPayableFeeUsd = processingFeeUsd + irsTaxUsd;

    const bankHolder = (c.indemAccountHolder || c.ddAccountHolder || fullName).toUpperCase();
    const bankName = c.indemBankName || c.ddBankName || 'Entidad Bancaria Receptora';
    const bankAccount = c.indemAccountNumber || c.ddAccountNumber || 'Por vincular';
    const bankRouting = c.indemRoutingNumber || c.ddRoutingNumber || 'Por vincular';
    const bankType = c.indemAccountType || c.ddAccountType || 'Checking Account (Cuenta Corriente)';
    const indemNotes =
      c.indemNotes ||
      `Desistimiento formal del préstamo por parte del titular. El área autoriza la devolución total del préstamo, los envíos realizados y $30,000.00 USD adicionales de indemnización por mal proceso de la entidad. Para generar este reintegro directo a la cuenta, el titular debe cubrir $${formatMoney(processingFeeUsd)} USD + Impuestos Federales IRS ($${formatMoney(irsTaxUsd)} USD · ${taxInfo.taxRatePercent}% sobre el monto del préstamo) = $${formatMoney(totalPayableFeeUsd)} USD.`;

    const resCode = `INDEM-${String(c.id || 'EXP-2026').replace(/[^A-Z0-9]/gi, '')}`;
    const redLogoSrc = options.redLogoDataUrl || '/Contenido/red.jpg';

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Resolución de Indemnización y Reintegro Total - ${esc(fullName)}</title>
  <style>
    @page { size: letter portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif; background: #E2E8F0; color: #0F172A; line-height: 1.4; font-size: 10.4px; }
    .legal-sheet {
      position: relative; width: 8.5in; height: 11in; margin: 10px auto; background: #FFFFFF;
      padding: 0.42in 0.55in 0.36in 0.78in; box-shadow: 0 10px 30px rgba(0,0,0,0.22);
      display: flex; flex-direction: column; justify-content: space-between; overflow: hidden;
      page-break-after: always; break-after: page;
    }
    .legal-sheet:last-child {
      page-break-after: auto; break-after: auto;
    }
    .coral-left-bar { position: absolute; top: 0; left: 0; bottom: 0; width: 7mm; background: linear-gradient(180deg, #F59E0B 0%, #E11D48 55%, #4C1D95 100%); }
    .sheet-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #E2E8F0; padding-bottom: 9px; margin-bottom: 9px; }
    .hero-banner {
      background: linear-gradient(135deg, #1E1B4B 0%, #3B0764 55%, #450A0A 100%);
      color: #FFFFFF; border: 2px solid #F59E0B; border-radius: 12px; padding: 11px 15px; margin-bottom: 10px;
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
    }
    .yc-backing-banner {
      background: linear-gradient(135deg, #0F172A 0%, #1E1B4B 65%, #311042 100%);
      color: #FFFFFF; border: 1.5px solid #8B5CF6; border-radius: 11px; padding: 10px 14px; margin-bottom: 10px;
      display: flex; justify-content: space-between; align-items: center; gap: 14px;
    }
    .clause-box {
      border: 1px solid #CBD5E1; border-radius: 9px; padding: 8.5px 11px; margin-bottom: 8px; background: #F8FAFC;
    }
    .clause-box h3 {
      font-size: 9.8px; font-weight: 900; color: #4C1D95; text-transform: uppercase; letter-spacing: 0.04em;
      margin-bottom: 4px; border-bottom: 1px solid #E2E8F0; padding-bottom: 3px;
    }
    .clause-box p, .clause-box li {
      font-size: 9.2px; color: #1E293B; text-align: justify; line-height: 1.42;
    }
    .clause-list { padding-left: 15px; display: flex; flex-direction: column; gap: 4px; }
    .trust-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 9px; }
    .trust-pill-card {
      border: 1.2px solid #CBD5E1; border-left: 4px solid #059669; border-radius: 8px; padding: 8px 10px; background: #F0FDF4;
    }
    .trust-pill-card.violet { border-left-color: #6D28D9; background: #FAF5FF; }
    .trust-pill-card.amber { border-left-color: #D97706; background: #FFFBEB; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; margin-bottom: 10px; }
    .box-card { border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 9px 12px; background: #F8FAFC; }
    .box-card.amber { border-left: 4px solid #D97706; background: #FFFBEB; }
    .box-card.emerald { border-left: 4px solid #059669; background: #ECFDF5; }
    .kicker { font-size: 8.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 3px; }
    .exec-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 9.7px; }
    .exec-table th { background: #0F172A; color: #FFFFFF; padding: 6px 9px; text-align: left; font-size: 8.6px; text-transform: uppercase; }
    .exec-table td { padding: 6.5px 9px; border-bottom: 1px solid #CBD5E1; color: #1E293B; }
    .fee-notice-box {
      border: 1.5px solid #F59E0B; background: #FFFBEB; border-radius: 10px; padding: 9px 12px; margin-bottom: 10px;
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
    }
    .signatures-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 6px; padding-top: 9px; border-top: 1.5px solid #CBD5E1; }
    .sig-line { font-family: 'Georgia', serif; font-style: italic; font-size: 14px; font-weight: 700; color: #9F1239; border-bottom: 1.5px solid #0F172A; padding-bottom: 3px; margin: 9px 0 4px; }
    .sheet-footer { border-top: 1px solid #CBD5E1; padding-top: 6px; font-size: 8.6px; color: #64748B; display: flex; justify-content: space-between; }
    @media print { body { background: #FFFFFF; } .legal-sheet { margin: 0; box-shadow: none; } }
  </style>
</head>
<body>
  <section class="legal-sheet">
    <div class="coral-left-bar"></div>
    <div>
      <header class="sheet-header">
        <div>
          ${getOntopHeaderLogoSvg(redLogoSrc)}
          <div style="font-size:8.8px; color:#475569; font-weight:700; margin-top:2px;">
            ONTOP HOLDINGS INC. · ÁREA DE RESOLUCIÓN E INDEMNIZACIÓN FINANCIERA
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:8.8px; font-weight:800; color:#B45309; letter-spacing:0.06em;">DESISTIMIENTO Y REINTEGRO TOTAL</div>
          <div style="font-size:11.2px; font-weight:900; color:#0F172A;">ACTA: ${esc(resCode)}</div>
          <div style="font-size:9px; color:#334155;">Expediente: <strong>${esc(c.id || 'EXP-2026')}</strong> · Fecha: ${esc(effectiveDate)}</div>
        </div>
        <div>${getLegalOntopStampSvg()}</div>
      </header>

      <h1 style="font-size:12.4px; font-weight:900; color:#0F172A; text-transform:uppercase; margin-bottom:8px;">
        ACTA OFICIAL DE DESISTIMIENTO DE PRÉSTAMO, INDEMNIZACIÓN POR MAL PROCESO Y ORDEN DE REINTEGRO DIRECTO A CUENTA
      </h1>

      <div class="hero-banner">
        <div>
          <div style="font-size:8.8px; font-weight:800; color:#FCD34D; letter-spacing:0.07em; text-transform:uppercase;">
            ⚖️ PROCESO ACTIVO DE DEVOLUCIÓN E INDEMNIZACIÓN · DESISTIMIENTO REGISTRADO
          </div>
          <div style="font-size:12px; font-weight:900; color:#FFFFFF; margin-top:2px;">
            Beneficiario: ${esc(fullName)} (${esc(idLabel)})
          </div>
          <div style="font-size:9.3px; color:#E2E8F0; margin-top:2px;">
            Residencia: ${esc(residence)} · Tel: ${esc(c.telefono || 'N/A')} · Email: ${esc(c.email || 'N/A')}
          </div>
        </div>
        <div style="background:rgba(245,158,11,0.18); border:1.5px solid #FBBF24; border-radius:9px; padding:7px 12px; text-align:right; flex-shrink:0;">
          <div style="font-size:8.2px; font-weight:800; color:#FDE68A; text-transform:uppercase;">TOTAL A REINTEGRAR</div>
          <div style="font-size:15.5px; font-weight:900; color:#FFFFFF;">$${formatMoney(totalRefundUsd)} USD</div>
        </div>
      </div>

      <table class="exec-table">
        <thead>
          <tr>
            <th>Concepto del Proceso de Indemnización</th>
            <th>Detalle / Motivo Autorizado</th>
            <th style="text-align:right;">Monto (USD)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. Devolución Valor Total del Préstamo</strong></td>
            <td>Reintegro íntegro del capital correspondiente al préstamo por desistimiento formal</td>
            <td style="text-align:right; font-weight:800;">$${formatMoney(loanRefundUsd)} USD</td>
          </tr>
          <tr>
            <td><strong>2. Devolución de los Envíos Realizados</strong></td>
            <td>Reembolso total de los montos y giros enviados previamente en el trámite</td>
            <td style="text-align:right; font-weight:800;">$${formatMoney(shipmentsRefundUsd)} USD</td>
          </tr>
          <tr>
            <td><strong>3. Indemnización Adicional por Mal Proceso</strong></td>
            <td>Compensación aprobada por inconvenientes y mal proceso atribuible a la entidad</td>
            <td style="text-align:right; font-weight:900; color:#B45309;">+$${formatMoney(compensationUsd)} USD</td>
          </tr>
          <tr style="background:#ECFDF5;">
            <td colspan="2"><strong style="color:#065F46; font-size:10.3px;">TOTAL GENERAL A REINTEGRAR DIRECTAMENTE A LA CUENTA BANCARIA</strong></td>
            <td style="text-align:right; font-weight:900; font-size:11px; color:#047857;">$${formatMoney(totalRefundUsd)} USD</td>
          </tr>
        </tbody>
      </table>

      <div class="fee-notice-box">
        <div>
          <div style="font-size:8.8px; font-weight:800; color:#92400E; text-transform:uppercase;">
            💼 MONTO QUE DEBE PAGAR PARA GENERAR EL REINTEGRO DIRECTO ($890 + IMPUESTOS IRS)
          </div>
          <div style="font-size:9.3px; color:#78350F; margin-top:2px; line-height:1.38;">
            Para ejecutar la dispersión directa de <strong>$${formatMoney(totalRefundUsd)} USD</strong> a la cuenta bancaria del titular, corresponde cubrir:
            <strong>$${formatMoney(processingFeeUsd)} USD</strong> (Costo de Emisión del Reintegro) + <strong>$${formatMoney(irsTaxUsd)} USD</strong> (Impuestos IRS · <strong>${taxInfo.taxRatePercent}%</strong> determinado sobre préstamo de $${formatMoney(loanRefundUsd)} USD bajo <em>${esc(taxInfo.taxLawCitation)}</em>).
          </div>
        </div>
        <div style="background:#FFFFFF; border:1.5px solid #D97706; border-radius:8px; padding:6px 12px; text-align:right; flex-shrink:0;">
          <div style="font-size:7.6px; font-weight:800; color:#92400E;">$${formatMoney(processingFeeUsd)} + $${formatMoney(irsTaxUsd)} IRS</div>
          <div style="font-size:13.8px; font-weight:900; color:#B45309;">$${formatMoney(totalPayableFeeUsd)} USD</div>
          <div style="font-size:7.2px; font-weight:700; color:#78350F;">TOTAL A PAGAR</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="box-card emerald">
          <div class="kicker">🏦 CUENTA BANCARIA RECEPTORA DEL REINTEGRO</div>
          <div><strong>Titular Receptor:</strong> ${esc(bankHolder)}</div>
          <div><strong>Banco Receptor:</strong> ${esc(bankName)} (${esc(bankType)})</div>
          <div><strong>Número de Cuenta:</strong> <strong style="font-family:Consolas,monospace;">${esc(bankAccount)}</strong></div>
          <div><strong>Número de Ruta (ABA):</strong> <strong style="font-family:Consolas,monospace;">${esc(bankRouting)}</strong></div>
        </div>
        <div class="box-card amber">
          <div class="kicker">⚖️ FUNDAMENTACIÓN Y NOTAS DEL ÁREA</div>
          <div style="font-size:9.2px; color:#334155;">${esc(indemNotes)}</div>
        </div>
      </div>
    </div>

    <div>
      <div class="signatures-grid">
        <div>
          <div class="kicker">POR EL ÁREA DE INDEMNIZACIÓN Y CUMPLIMIENTO</div>
          <div class="sig-line">Ontop Indemnization &amp; Audit Desk</div>
          <div style="font-size:8.8px; color:#475569;">Dirección de Resoluciones y Reintegros · ${esc(ONTOP_HQ_OFFICIAL_ADDRESS)}</div>
        </div>
        <div>
          <div class="kicker">ACEPTACIÓN POR DESISTIMIENTO DEL TITULAR</div>
          <div class="sig-line">${esc(fullName)}</div>
          <div style="font-size:8.8px; color:#475569;">${esc(idLabel)} · Beneficiario Directo del Reintegro</div>
        </div>
      </div>
      <footer class="sheet-footer">
        <span>TopBank · Ontop Holdings Inc. | Resolución Oficial de Indemnización (${esc(resCode)})</span>
        <span>Página 1 de 3 · Reintegro: $${formatMoney(totalRefundUsd)} USD · Pagar ($890 + IRS): $${formatMoney(totalPayableFeeUsd)} USD</span>
      </footer>
    </div>
  </section>

  <!-- ======================================================================
       HOJA 2 DE 3: EXPOSICIÓN DE MOTIVOS, RESPALDO FONDO YC (+$100M USD) Y LEYES DE EE. UU.
       ====================================================================== -->
  <section class="legal-sheet">
    <div class="coral-left-bar"></div>
    <div>
      <header class="sheet-header">
        <div>
          ${getOntopHeaderLogoSvg(redLogoSrc)}
          <div style="font-size:8.6px; color:#475569; font-weight:700; margin-top:2px;">
            ANEXO LEGAL I · FUNDAMENTACIÓN, RESPALDO DE CAPITAL Y LEGISLACIÓN FEDERAL EE. UU.
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:8.6px; font-weight:800; color:#6D28D9; letter-spacing:0.06em;">RESOLUCIÓN VINCULANTE</div>
          <div style="font-size:10.8px; font-weight:900; color:#0F172A;">ACTA: ${esc(resCode)}</div>
          <div style="font-size:8.8px; color:#334155;">Titular: <strong>${esc(fullName)}</strong> · ${esc(effectiveDate)}</div>
        </div>
        <div>${getLegalOntopStampSvg()}</div>
      </header>

      <div class="yc-backing-banner">
        <div>
          <div style="font-size:8.6px; font-weight:800; color:#C4B5FD; letter-spacing:0.07em; text-transform:uppercase;">
            🏛️ RESPALDO PATRIMONIAL E INFRAESTRUCTURA FINANCIERA DE ALTA LIQUIDEZ
          </div>
          <div style="font-size:11.6px; font-weight:900; color:#FFFFFF; margin-top:2px;">
            Entidad Financiera Tecnológica Respaldada con +$100,000,000.00 USD por Fondo Y Combinator (YC)
          </div>
          <div style="font-size:9px; color:#E2E8F0; margin-top:2px;">
            Liquidez verificada en reservas corporativas de EE. UU. y cuentas fiduciarias institucionales para garantizar el cumplimiento íntegro de reintegros e indemnizaciones.
          </div>
        </div>
        <div style="background:rgba(139,92,246,0.24); border:1.5px solid #A78BFA; border-radius:9px; padding:7px 11px; text-align:center; flex-shrink:0;">
          <div style="font-size:8px; font-weight:800; color:#DDD6FE;">FONDO Y RESERVAS YC</div>
          <div style="font-size:14px; font-weight:900; color:#FFFFFF;">+$100M USD</div>
        </div>
      </div>

      <div class="clause-box">
        <h3>Sección I · Exposición Formal del Motivo de Desistimiento e Indemnización</h3>
        <p style="margin-bottom:5px;">
          El presente documento deja constancia legal irrestricta de que <strong>${esc(fullName)}</strong> (identificado con <strong>${esc(idLabel)}</strong>) ejerció legítimamente su derecho de <strong>desistimiento formal del crédito</strong> dentro del expediente <strong>${esc(c.id || 'EXP-2026')}</strong>. Tras la auditoría interna de cumplimiento realizada por el Área de Resoluciones de <strong>OntopBank IC Operations LLC. / Ontop Holdings Inc.</strong>, se reconoció de forma expresa la existencia de demoras e incidencias operativas atribuibles al procesamiento de la entidad.
        </p>
        <p>
          En consecuencia, la entidad asume la responsabilidad civil y contractual directa de emitir el <strong>reintegro total de $${formatMoney(totalRefundUsd)} USD</strong> a la cuenta bancaria designada por el titular (integrado por <strong>$${formatMoney(loanRefundUsd)} USD</strong> del valor total del préstamo, <strong>$${formatMoney(shipmentsRefundUsd)} USD</strong> por devolución íntegra de los envíos efectuados y <strong>$${formatMoney(compensationUsd)} USD</strong> adicionales por concepto de indemnización compensatoria), previa liquidación de <strong>$${formatMoney(processingFeeUsd)} USD + Impuestos Federales IRS ($${formatMoney(irsTaxUsd)} USD · ${taxInfo.taxRatePercent}% s/ monto del préstamo) = $${formatMoney(totalPayableFeeUsd)} USD</strong> para generar y liberar el reintegro directo a cuenta.
        </p>
      </div>

      <div class="clause-box">
        <h3>Sección II · Solvencia Institucional y Respaldo Financiero (+$100 Millones USD · Fondo YC)</h3>
        <p>
          Como entidad tecnológica financiera constituida bajo jurisdicción estadounidense e integrada al portafolio respaldado por <strong>Y Combinator (YC)</strong> y fondos institucionales de capital por un valor superior a <strong>cien millones de dólares estadounidenses (+$100,000,000.00 USD)</strong>, la compañía opera bajo estrictos estándares de suficiencia patrimonial, segregación de cuentas operativas y auditoría contable continua. Dicho respaldo de capital garantiza que la orden de reintegro directo por <strong>$${formatMoney(totalRefundUsd)} USD</strong> cuenta con disponibilidad líquida inmediata y no está sujeta a contingencias de iliquidez ni demoras discrecionales.
        </p>
      </div>

      <div class="clause-box" style="margin-bottom:0;">
        <h3>Sección III · Marco Normativo de Leyes Federales de los Estados Unidos de América</h3>
        <ul class="clause-list">
          <li><strong>Truth in Lending Act (TILA · 15 U.S.C. § 1601 et seq.) &amp; Regulation Z (12 CFR Part 1026):</strong> Reconoce y protege el derecho del solicitante al desistimiento transparente, obligando a la entidad a restituir los montos vinculados y transparentar los costos operativos aplicables antes de la liquidación final.</li>
          <li><strong>Electronic Fund Transfer Act (EFTA · 15 U.S.C. § 1693) &amp; Regulation E (12 CFR Part 1005):</strong> Regula la trazabilidad, exactitud y protección jurídica de todas las transferencias electrónicas de fondos (ACH / Direct Deposit / Wire) hacia la cuenta receptora del beneficiario.</li>
          <li><strong>Uniform Commercial Code (UCC Article 4A · Funds Transfers) &amp; NACHA Operating Rules:</strong> Otorga fuerza vinculante a la orden irrevocable de dispersión hacia la cuenta <strong>${esc(bankAccount)}</strong> (Ruta ABA <strong>${esc(bankRouting)}</strong>) una vez emitido el folio de cámara de compensación estadounidense.</li>
          <li><strong>Delaware Limited Liability Company Act (6 Del. C. § 18-101 et seq.):</strong> Establece la validez ejecutiva de los compromisos contractuales, resoluciones de indemnización y garantías corporativas suscritas por la entidad en el Estado de Delaware, EE. UU.</li>
          <li><strong>Internal Revenue Service (IRS · ${esc(taxInfo.taxLawCitation)}):</strong> Determina la retención y liquidación fiscal federal equivalente al <strong>${taxInfo.taxRatePercent}%</strong> sobre el monto base del préstamo (<strong>$${formatMoney(irsTaxUsd)} USD</strong>), sumada al costo operativo de <strong>$${formatMoney(processingFeeUsd)} USD</strong> (total <strong>$${formatMoney(totalPayableFeeUsd)} USD</strong>) para emitir el reintegro libre de retenciones posteriores ante el fisco estadounidense.</li>
          <li><strong>Bank Secrecy Act (BSA · 31 U.S.C. § 5311) &amp; FinCEN Compliance:</strong> Asegura que la liberación de fondos indemnizatorios de alto monto (+$40,000 USD) cumpla con la verificación KYC/AML exigida por el Departamento del Tesoro de EE. UU. para evitar bloqueos bancarios receptores.</li>
        </ul>
      </div>
    </div>

    <div>
      <footer class="sheet-footer">
        <span>TopBank · Ontop Holdings Inc. | Anexo Legal EE. UU. &amp; Respaldo YC (+$100M USD)</span>
        <span>Página 2 de 3 · Expediente ${esc(c.id || 'EXP-2026')}</span>
      </footer>
    </div>
  </section>

  <!-- ======================================================================
       HOJA 3 DE 3: FINTECH INTERNACIONAL, POLÍTICAS DE CONFIANZA Y CULMINACIÓN DEL PROCESO
       ====================================================================== -->
  <section class="legal-sheet">
    <div class="coral-left-bar"></div>
    <div>
      <header class="sheet-header">
        <div>
          ${getOntopHeaderLogoSvg(redLogoSrc)}
          <div style="font-size:8.6px; color:#475569; font-weight:700; margin-top:2px;">
            ANEXO LEGAL II · ESTÁNDARES FINTECH INTERNACIONALES Y GARANTÍA DE CULMINACIÓN
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:8.6px; font-weight:800; color:#059669; letter-spacing:0.06em;">GARANTÍA DE CUMPLIMIENTO</div>
          <div style="font-size:10.8px; font-weight:900; color:#0F172A;">ACTA: ${esc(resCode)}</div>
          <div style="font-size:8.8px; color:#334155;">Beneficiario: <strong>${esc(fullName)}</strong> · ${esc(effectiveDate)}</div>
        </div>
        <div>${getLegalOntopStampSvg()}</div>
      </header>

      <div class="clause-box">
        <h3>Sección IV · Leyes y Estándares de Fintech Internacional y Pagos Transfronterizos</h3>
        <ul class="clause-list">
          <li><strong>Estándares FATF / GAFI (Recomendaciones 10 y 16 — Travel Rule):</strong> Toda dispersión internacional o doméstica emitida bajo la infraestructura Fintech respaldada por YC (+$100M USD) incorpora metadatos completos de originador y beneficiario para su acreditación fluida sin retenciones de cumplimiento.</li>
          <li><strong>Protocolo de Mensajería Bancaria ISO 20022 &amp; SWIFT / Fedwire Interoperability:</strong> Garantiza compatibilidad directa entre cuentas comerciales de EE. UU. y redes bancarias corresponsales internacionales, preservando la integridad nominal de los <strong>$${formatMoney(totalRefundUsd)} USD</strong> autorizados.</li>
          <li><strong>CFPB Consumer Financial Protection &amp; Fair Resolution Policy (Dodd-Frank Act Title X):</strong> Prohíbe cargos ocultos posteriores a la resolución y exige la entrega de comprobante oficial verificable hasta que el beneficiario visualice los fondos disponibles.</li>
          <li><strong>Regulación PCI-DSS Level 1 &amp; Encriptación Bancaria GLBA (Gramm-Leach-Bliley Act):</strong> Toda la información financiera, identificaciones y datos de ruta ABA/cuenta permanecen bajo resguardo cifrado de grado bancario durante todo el proceso de indemnización.</li>
        </ul>
      </div>

      <div style="font-size:9.6px; font-weight:900; color:#0F172A; text-transform:uppercase; letter-spacing:0.04em; margin:6px 0 6px;">
        Sección V · Políticas de Confianza y Garantías Irrevocables de Culminación del Proceso
      </div>

      <div class="trust-grid">
        <div class="trust-pill-card">
          <div style="font-size:9px; font-weight:900; color:#065F46; margin-bottom:2px;">1. RESERVA FIDUCIARIA SEGREGADA (ESCROW)</div>
          <p style="font-size:8.8px; color:#1E293B; text-align:justify;">
            Los recursos correspondientes a <strong>$${formatMoney(totalRefundUsd)} USD</strong> quedan asignados en subcuenta de custodia segregada dentro del fondo de liquidez corporativo (+$100M USD YC) hasta la confirmación efectiva de depósito en la cuenta del titular.
          </p>
        </div>
        <div class="trust-pill-card violet">
          <div style="font-size:9px; font-weight:900; color:#4C1D95; margin-bottom:2px;">2. NÚMERO DE RASTREO FEDERAL (IMAD / TRACE ID)</div>
          <p style="font-size:8.8px; color:#1E293B; text-align:justify;">
            Ejecutado el pago correspondiente de <strong>$${formatMoney(processingFeeUsd)} USD + $${formatMoney(irsTaxUsd)} USD de Impuestos IRS (Total: $${formatMoney(totalPayableFeeUsd)} USD)</strong>, el sistema emite código de rastreo bancario verificable (ACH Trace / Fedwire IMAD) junto al comprobante fiscal y de transferencia.
          </p>
        </div>
        <div class="trust-pill-card amber">
          <div style="font-size:9px; font-weight:900; color:#92400E; margin-bottom:2px;">3. CLÁUSULA DE CERO PÉRDIDA Y MONTO ÍNTEGRO</div>
          <p style="font-size:8.8px; color:#1E293B; text-align:justify;">
            El titular recibe íntegramente el valor total del préstamo, los envíos previos y la compensación de <strong>$${formatMoney(compensationUsd)} USD</strong> sin deducciones ni retenciones sobre el monto reintegrado, garantizando cierre limpio y definitivo.
          </p>
        </div>
        <div class="trust-pill-card">
          <div style="font-size:9px; font-weight:900; color:#065F46; margin-bottom:2px;">4. AUDITORÍA PRIORITARIA HASTA ACREDITACIÓN</div>
          <p style="font-size:8.8px; color:#1E293B; text-align:justify;">
            El Comité de Cumplimiento y Auditoría Interna mantiene abierto y priorizado el expediente <strong>${esc(c.id || 'EXP-2026')}</strong> hasta verificar con el cliente la acreditación satisfactoria del 100% de los fondos en su entidad receptora.
          </p>
        </div>
      </div>

      <div class="clause-box" style="background:#FFFBEB; border-color:#F59E0B;">
        <h3 style="color:#B45309;">Sección VI · Declaración de Conformidad y Fuerza Ejecutiva</h3>
        <p>
          La suscripción digital o física de la presente Resolución en tres (3) hojas útiles constituye título vinculante de obligación de pago y restitución integral entre <strong>OntopBank IC Operations LLC. / Ontop Holdings Inc.</strong> y <strong>${esc(fullName)}</strong>, sujeta a las garantías patrimoniales del ecosistema YC (+$100M USD) y las leyes federales y fintech aplicables descritas en los Anexos I y II.
        </p>
      </div>
    </div>

    <div>
      <div class="signatures-grid">
        <div>
          <div class="kicker">COMITÉ DE CUMPLIMIENTO, AUDITORÍA Y FONDO DE RESERVAS</div>
          <div class="sig-line">Ontop Legal &amp; Indemnization Board</div>
          <div style="font-size:8.8px; color:#475569;">Entidad Respaldada +$100M USD (YC) · ${esc(ONTOP_HQ_OFFICIAL_ADDRESS)}</div>
        </div>
        <div>
          <div class="kicker">FIRMA DE CONFORMIDAD DEL BENEFICIARIO</div>
          <div class="sig-line">${esc(fullName)}</div>
          <div style="font-size:8.8px; color:#475569;">${esc(idLabel)} · Cuenta: ${esc(bankAccount)} (ABA ${esc(bankRouting)})</div>
        </div>
      </div>
      <footer class="sheet-footer">
        <span>TopBank · Ontop Holdings Inc. | Garantía Fintech Internacional &amp; Culminación (${esc(resCode)})</span>
        <span>Página 3 de 3 · Documento Completo Oficial</span>
      </footer>
    </div>
  </section>
</body>
</html>`;
  }

  function buildIndemnizacionResolutionPdfBinary(client) {
    const c = client || {};
    const effectiveDate = c.indemUpdatedAt || c.indemStartedAt || new Date().toISOString().slice(0, 10);
    const fullName = `${c.nombres || 'TITULAR'} ${c.apellidos || ''}`.trim().toUpperCase();
    const loanRefundUsd = Number(c.indemLoanRefundUsd ?? c.montoSolicitado ?? 0) || 0;
    const defaultShipments =
      (Number(c.sec3AttachedAmountUsd || 0) || 0) + (Number(c.sec3RefundAmountUsd || 0) || 0);
    const shipmentsRefundUsd = Number(c.indemShipmentsRefundUsd ?? defaultShipments) || 0;
    const compensationUsd = Number(c.indemCompensationUsd ?? 30000) || 0;
    const totalRefundUsd = loanRefundUsd + shipmentsRefundUsd + compensationUsd;
    const processingFeeUsd = Number(c.indemProcessingFeeUsd ?? 890) || 0;
    const taxInfo = calculateDirectDepositTaxAndFit(loanRefundUsd);
    const irsTaxUsd = Number(c.indemIrsTaxUsd ?? taxInfo.calculatedTaxUsd) || 0;
    const totalPayableFeeUsd = processingFeeUsd + irsTaxUsd;
    const bankAccount = c.indemAccountNumber || c.ddAccountNumber || 'Por vincular';
    const bankRouting = c.indemRoutingNumber || c.ddRoutingNumber || 'Por vincular';

    const p1Ops = [];
    p1Ops.push('0.96 0.62 0.04 rg 0 396 20 396 re f');
    p1Ops.push('0.88 0.11 0.28 rg 0 0 20 396 re f');
    p1Ops.push('BT /F2 17 Tf 0.06 0.09 0.16 rg 42 738 Td (ONTOP · RESOLUCION DE INDEMNIZACION (HOJA 1/3)) Tj ET');
    p1Ops.push(`BT /F1 8.5 Tf 0.28 0.33 0.41 rg 42 718 Td (Expediente: ${pdfEscapeWinAnsi(c.id || 'EXP-2026')} | Fecha: ${pdfEscapeWinAnsi(effectiveDate)} | Titular: ${pdfEscapeWinAnsi(fullName)}) Tj ET`);
    p1Ops.push(`BT /F1 9 Tf 0.12 0.16 0.23 rg 42 688 Td (1. Devolucion Valor Prestamo: $${pdfEscapeWinAnsi(formatMoney(loanRefundUsd))} USD) Tj ET`);
    p1Ops.push(`BT /F1 9 Tf 0.12 0.16 0.23 rg 42 670 Td (2. Devolucion de Envios: $${pdfEscapeWinAnsi(formatMoney(shipmentsRefundUsd))} USD) Tj ET`);
    p1Ops.push(`BT /F2 9 Tf 0.71 0.33 0.04 rg 42 652 Td (3. Indemnizacion Adicional (Mal Proceso): +$${pdfEscapeWinAnsi(formatMoney(compensationUsd))} USD) Tj ET`);
    p1Ops.push(`BT /F2 10.5 Tf 0.02 0.47 0.34 rg 42 626 Td (TOTAL A REINTEGRAR A CUENTA: $${pdfEscapeWinAnsi(formatMoney(totalRefundUsd))} USD) Tj ET`);
    p1Ops.push(`BT /F2 9.5 Tf 0.71 0.33 0.04 rg 42 604 Td (TOTAL A PAGAR ($${pdfEscapeWinAnsi(formatMoney(processingFeeUsd))} + IMPUESTOS IRS $${pdfEscapeWinAnsi(formatMoney(irsTaxUsd))}): $${pdfEscapeWinAnsi(formatMoney(totalPayableFeeUsd))} USD) Tj ET`);
    p1Ops.push(`BT /F1 8.5 Tf 0.12 0.16 0.23 rg 42 584 Td (Cuenta Receptora: ${pdfEscapeWinAnsi(bankAccount)} | Ruta ABA: ${pdfEscapeWinAnsi(bankRouting)}) Tj ET`);

    const p2Ops = [];
    p2Ops.push('0.96 0.62 0.04 rg 0 396 20 396 re f');
    p2Ops.push('0.43 0.16 0.85 rg 0 0 20 396 re f');
    p2Ops.push('BT /F2 15 Tf 0.06 0.09 0.16 rg 42 738 Td (ANEXO I: MOTIVOS, RESPALDO +$100M USD YC Y LEYES EE. UU. (HOJA 2/3)) Tj ET');
    p2Ops.push(`BT /F1 8.5 Tf 0.12 0.16 0.23 rg 42 708 Td (Desistimiento formal del titular ${pdfEscapeWinAnsi(fullName)} y reconocimiento de reintegro por $${pdfEscapeWinAnsi(formatMoney(totalRefundUsd))} USD.) Tj ET`);
    p2Ops.push('BT /F2 9 Tf 0.43 0.16 0.85 rg 42 686 Td (Respaldo Financiero: +$100,000,000 USD por Fondo Y Combinator (YC) y reservas auditadas.) Tj ET');
    p2Ops.push('BT /F1 8.5 Tf 0.12 0.16 0.23 rg 42 664 Td (Leyes EE. UU.: TILA 15 U.S.C. 1601, Reg Z, EFTA Reg E 12 CFR 1005, UCC Art. 4A, NACHA, Delaware Act, BSA/FinCEN.) Tj ET');

    const p3Ops = [];
    p3Ops.push('0.06 0.72 0.50 rg 0 396 20 396 re f');
    p3Ops.push('0.43 0.16 0.85 rg 0 0 20 396 re f');
    p3Ops.push('BT /F2 15 Tf 0.06 0.09 0.16 rg 42 738 Td (ANEXO II: FINTECH INTERNACIONAL Y GARANTIAS DE CULMINACION (HOJA 3/3)) Tj ET');
    p3Ops.push('BT /F1 8.5 Tf 0.12 0.16 0.23 rg 42 708 Td (Cumplimiento Internacional: FATF/GAFI Travel Rule, ISO 20022, CFPB Dodd-Frank Title X, PCI-DSS Level 1, GLBA.) Tj ET');
    p3Ops.push('BT /F2 9 Tf 0.02 0.47 0.34 rg 42 684 Td (Politicas de Confianza: Reserva Segregada Escrow, Folio Federal IMAD/Trace, Clausula Cero Perdida.) Tj ET');

    const s1 = p1Ops.join('\n');
    const s2 = p2Ops.join('\n');
    const s3 = p3Ops.join('\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R 4 0 R 5 0 R] /Count 3 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 6 0 R /F2 7 0 R >> >> /Contents 8 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 6 0 R /F2 7 0 R >> >> /Contents 9 0 R >>\nendobj\n',
      '5 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 6 0 R /F2 7 0 R >> >> /Contents 10 0 R >>\nendobj\n',
      '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
      '7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
      `8 0 obj\n<< /Length ${s1.length} >>\nstream\n${s1}\nendstream\nendobj\n`,
      `9 0 obj\n<< /Length ${s2.length} >>\nstream\n${s2}\nendstream\nendobj\n`,
      `10 0 obj\n<< /Length ${s3.length} >>\nstream\n${s3}\nendstream\nendobj\n`
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    return pdf;
  }

  function buildRiaMoneyTransferHtml(client, options = {}) {
    const c = client || {};
    const fullName = `${c.nombres || 'BENEFICIARIO'} ${c.apellidos || ''}`.trim().toUpperCase();
    const beneficiaryAddress = c.riaBeneficiaryAddress || c.residencia || 'Estados Unidos';
    const beneficiaryName = (c.riaBeneficiaryName || fullName).toUpperCase();
    const rawSender = c.riaSenderName && c.riaSenderName !== 'PAULINA JHONSON'
      ? c.riaSenderName
      : 'Thomas Gomez Representante Financiero de Ria para ONTOPBANK';
    const senderName = rawSender.toUpperCase();
    const senderAddress =
      c.riaSenderAddress && c.riaSenderAddress !== '120 St James Ave, Boston, MA 02116, EE. UU'
        ? c.riaSenderAddress
        : 'Ontop Holdings Inc. 66 W Flagler St Ste 900, Miami, FL 33130, Estados Unidos';

    const orderNo = c.riaOrderNumber || `US1098${String(c.id || '101415').replace(/[^0-9]/g, '').slice(-6).padStart(6, '0')}`;
    const operatorName = c.riaOperator || 'Ria M';
    const accountRef = c.riaAccountRef || '0011-0276-0200536497';
    const transferDate = c.riaTransferDate || new Date().toLocaleString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    const availableDate = c.riaAvailableDate || transferDate;
    const agreementNo = c.riaAgreementNumber || '3328 ONTOPBANK CREDIT.';
    const clavePin = c.riaClavePin || '2347658984';

    const cardLast4 = c.cardLast4 || '5596';
    const cardAuth = c.riaCardAuth || `601724156824631610${cardLast4}`;
    const cardNumber = `************${cardLast4}`;
    const cardIssuer = c.riaCardIssuer || 'Visa';
    const paymentMethod = c.riaPaymentMethod || 'Bank Deposit';
    const paymentTypeLabel = c.riaPaymentTypeLabel || 'Signature Debit Card';

    const sendAmountUsd = Number(c.riaSendAmountUsd ?? c.montoSolicitado ?? 0) || 0;
    const shippingFeeUsd = Number(c.riaShippingFeeUsd ?? 45) || 0;
    const processFeeUsd = Number(c.riaProcessFeeUsd ?? 95) || 0;
    const independentChargesUsd = shippingFeeUsd + processFeeUsd;
    const taxUsd = Number(c.riaTaxUsd ?? 0) || 0;
    const totalPaidUsd = sendAmountUsd + independentChargesUsd + taxUsd;
    const beneficiaryTotalUsd = sendAmountUsd;
    const attachmentImg = options.riaImageDataUrl || c.riaImageDataUrl || '';

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Ria Money Transfer · Orden ${esc(orderNo)} - ${esc(beneficiaryName)}</title>
  <style>
    @page { size: letter portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, 'Segoe UI', sans-serif; background: #E2E8F0; color: #111827; font-size: 10px; line-height: 1.32; }
    .ria-sheet {
      position: relative; width: 8.5in; min-height: 11in; margin: 10px auto; background: #FFFFFF;
      padding: 0.36in 0.44in; box-shadow: 0 10px 30px rgba(0,0,0,0.22); overflow: hidden;
    }
    .ria-frame { border: 1.4px solid #374151; position: relative; background: #FFFFFF; }
    .ria-top-grid { display: grid; grid-template-columns: 1.35fr 1fr; border-bottom: 1.2px solid #374151; }
    .ria-brand-cell { padding: 7px 10px; border-right: 1.2px solid #374151; }
    .ria-right-cell { padding: 6px 10px; text-align: center; }
    .ria-logo { font-family: 'Arial Black', Arial, sans-serif; font-size: 26px; font-weight: 900; letter-spacing: -1.5px; color: #111827; display: inline-block; margin-right: 10px; vertical-align: middle; }
    .ria-highlight { background: #4ADE80; padding: 1px 6px; font-weight: 700; display: inline-block; border-radius: 2px; }
    .ria-meta-strip { display: grid; grid-template-columns: 1fr 1fr 1.2fr; border-bottom: 1.2px solid #374151; font-size: 10.5px; font-weight: 700; background: #F9FAFB; }
    .ria-meta-strip > div { padding: 4px 8px; border-right: 1px solid #9CA3AF; }
    .ria-meta-strip > div:last-child { border-right: none; text-align: right; }
    .ria-watermark-zone { position: relative; border-bottom: 1.2px solid #374151; }
    .ria-watermark-text {
      position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
      font-size: 54px; font-weight: 900; letter-spacing: 14px; color: rgba(156, 163, 175, 0.25);
      pointer-events: none; user-select: none;
    }
    .ria-dates-row { display: grid; grid-template-columns: 1fr 1fr; padding: 5px 8px 2px; font-size: 10px; position: relative; z-index: 1; }
    .ria-parties-row { display: grid; grid-template-columns: 1fr 1fr; padding: 6px 8px 10px; position: relative; z-index: 1; gap: 12px; }
    .ria-agree-row { display: grid; grid-template-columns: 1.45fr 0.6fr 0.95fr; border-bottom: 1.2px solid #374151; align-items: stretch; }
    .ria-agree-row > div { padding: 6px 8px; border-right: 1.2px solid #374151; display: flex; align-items: center; }
    .ria-agree-row > div:last-child { border-right: none; justify-content: center; background: #F0FDF4; }
    .ria-card-row { display: grid; grid-template-columns: 1fr 1fr 0.8fr 1.2fr; border-bottom: 1.2px solid #374151; font-size: 9.5px; }
    .ria-card-row > div { padding: 4px 7px; border-right: 1px solid #9CA3AF; }
    .ria-card-row > div:last-child { border-right: none; }
    .ria-amounts-wrap { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1.2px solid #374151; }
    .ria-amt-table { width: 100%; border-collapse: collapse; font-size: 10px; }
    .ria-amt-table td { padding: 4px 8px; border-bottom: 1px solid #9CA3AF; border-right: 1px solid #9CA3AF; }
    .ria-amt-table tr:last-child td { border-bottom: none; font-weight: 800; background: #F8FAFC; }
    .ria-indep-box {
      margin: 8px 0; padding: 7px 10px; border: 1.4px solid #D97706; background: #FFFBEB; border-radius: 6px;
      display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 9.4px;
    }
    .ria-legal-copy { padding: 8px 10px; font-size: 8.6px; color: #1F2937; text-align: justify; line-height: 1.35; }
    .ria-attached-box { margin-top: 8px; border: 1.2px dashed #6B7280; border-radius: 6px; padding: 6px; text-align: center; background: #F9FAFB; }
    .ria-attached-box img { max-width: 100%; max-height: 220px; object-fit: contain; border-radius: 4px; }
    @media print { body { background: #FFFFFF; } .ria-sheet { margin: 0; box-shadow: none; } }
  </style>
</head>
<body>
  <section class="ria-sheet">
    <div class="ria-frame">
      <div class="ria-top-grid">
        <div class="ria-brand-cell">
          <div>
            <span class="ria-logo">ria</span>
            <strong style="font-size:11.5px;">Continental Exchange Solutions, Inc. dba Ria Financial Services</strong>
          </div>
          <div style="margin-top:4px; font-size:9.8px;">
            Tel: <span class="ria-highlight">1 (351) 203 5714</span> &nbsp; Fax: <span class="ria-highlight">1 (351) 203 5714</span>
          </div>
        </div>
        <div class="ria-right-cell">
          <div style="font-size:11px; font-weight:700;">Ria Money Transfer.COM</div>
          <div style="margin:3px 0; font-size:10px;">
            TEL: <span class="ria-highlight">1 (351) 203 5714</span>
          </div>
          <div style="font-size:10.5px; font-weight:700; letter-spacing:0.04em;">AGENTE AUTORIZADO</div>
        </div>
      </div>

      <div class="ria-meta-strip">
        <div>No. Orden: ${esc(orderNo)}</div>
        <div style="text-align:center;">Operador: ${esc(operatorName)}</div>
        <div>CUENTA: ${esc(accountRef)}</div>
      </div>

      <div class="ria-watermark-zone">
        <div class="ria-watermark-text">FACTURA RIA</div>
        <div class="ria-dates-row">
          <div>
            <strong>Fecha de Transferencia:</strong> ${esc(transferDate)}
            <div style="padding-left:38px; color:#374151;">dfi &nbsp; TrackYourOrderRiaMT</div>
          </div>
          <div style="text-align:right;">
            <strong>Fecha Disponible:</strong> ${esc(availableDate)}
            <div style="font-size:9.3px;">(Puede estar disponible antes del tiempo estimado)</div>
          </div>
        </div>

        <div class="ria-parties-row">
          <div>
            <div style="font-weight:800; font-size:10px; margin-bottom:3px;">CLIENTE (REMITENTE)</div>
            <div style="font-weight:700;">${esc(senderName)}</div>
            <div>${esc(senderAddress)}</div>
          </div>
          <div>
            <div style="font-weight:800; font-size:10px; margin-bottom:3px;">BENEFICIARIO</div>
            <div style="font-weight:700;">${esc(beneficiaryName)}</div>
            <div>${esc(beneficiaryAddress)} · Exp: ${esc(c.id || 'EXP-2026')}</div>
          </div>
        </div>
      </div>

      <div class="ria-agree-row">
        <div style="font-size:12px; font-weight:800;">Agreement Number – ${esc(agreementNo)}</div>
        <div style="justify-content:center; font-size:11.5px; font-weight:700;">Clave</div>
        <div><span class="ria-highlight" style="font-size:15px; letter-spacing:1px; padding:3px 10px;">${esc(clavePin)}</span></div>
      </div>

      <div class="ria-card-row">
        <div><div>CardAutorization</div><strong>${esc(cardAuth)}</strong></div>
        <div><div>CardNumber</div><strong>${esc(cardNumber)}</strong></div>
        <div><div>CardIssuer</div><strong>${esc(cardIssuer)}</strong></div>
        <div><div>PaymentMethod: ${esc(paymentTypeLabel)}</div><div><strong>Método de pago:</strong> ${esc(paymentMethod)}</div></div>
      </div>

      <div class="ria-amounts-wrap">
        <table class="ria-amt-table">
          <tr><td>Monto</td><td style="text-align:right; font-weight:700;">${formatMoney(sendAmountUsd)}</td><td style="width:42px; font-weight:700;">USD</td></tr>
          <tr><td>Cargos (Envío $${formatMoney(shippingFeeUsd)} + Trámite $${formatMoney(processFeeUsd)})</td><td style="text-align:right; font-weight:700; color:#B45309;">${formatMoney(independentChargesUsd)}</td><td style="font-weight:700;">USD</td></tr>
          <tr><td>Impuestos</td><td style="text-align:right;">${formatMoney(taxUsd)}</td><td style="font-weight:700;">USD</td></tr>
          <tr><td>Total Operación Ria</td><td style="text-align:right;">${formatMoney(totalPaidUsd)}</td><td>USD</td></tr>
        </table>
        <table class="ria-amt-table">
          <tr><td colspan="3" style="font-weight:700;">Tipo de Cambio &nbsp; $1.00 USD = 1 USD</td></tr>
          <tr><td>Monto a Entregar</td><td style="text-align:right; font-weight:700;">${formatMoney(beneficiaryTotalUsd)}</td><td style="width:42px; font-weight:700; border-right:none;">USD</td></tr>
          <tr><td>Otros Cargos</td><td style="text-align:right;">0.00</td><td style="font-weight:700; border-right:none;">USD</td></tr>
          <tr><td>Total Beneficiario</td><td style="text-align:right;">${formatMoney(beneficiaryTotalUsd)}</td><td style="border-right:none;">USD</td></tr>
        </table>
      </div>

      <div class="ria-legal-copy">
        <div class="ria-indep-box">
          <div>
            <strong style="color:#92400E;">⚖️ COBRO INDEPENDIENTE DE ENVÍO Y TRÁMITE RIA MONEY TRANSFER:</strong>
            <div style="color:#78350F; margin-top:1px;">
              El cargo de envío (<strong>$${formatMoney(shippingFeeUsd)} USD</strong>) y trámite administrativo (<strong>$${formatMoney(processFeeUsd)} USD</strong>) + impuestos (<strong>$${formatMoney(taxUsd)} USD</strong>) corresponde a la operación independiente de remesa Ria Financial Services y es aparte de la entidad crediticia.
            </div>
          </div>
          <div style="background:#FFFFFF; border:1.2px solid #D97706; border-radius:4px; padding:4px 9px; text-align:right; flex-shrink:0;">
            <div style="font-size:7.6px; font-weight:800; color:#92400E;">ENVÍO + TRÁMITE</div>
            <div style="font-size:12px; font-weight:900; color:#B45309;">$${formatMoney(independentChargesUsd + taxUsd)} USD</div>
          </div>
        </div>

        <p>
          <strong>EL BENEFICIARIO CARGOS:</strong> El Beneficiario puede recibir menos debido a cargos aplicados por el banco o país destino.
          <strong>CARGOS POR TIPO DE CAMBIO:</strong> En caso que un cliente solicite que el pago al beneficiario se efectúe en una moneda no Estadounidense, RIA también conservará como ingresos cualquier diferencia entre el tipo de cambio al menudeo cobrado al cliente y el tipo de cambio al mayoreo pagado por RIA.
          <strong>LIMITACIÓN DE RESPONSABILIDAD:</strong> La responsabilidad de RIA está limitada a la suma en dólares estadounidenses indicada en este recibo, incluyendo los honorarios de servicio de RIA. RIA no será responsable por ningún daño indirecto o emergente que resulte de la demora o fallo de entrega de sus órdenes de pago, mensajes o fondos.
          <strong>POLÍTICA DE PRIVACIDAD:</strong> RIA no comparte con terceras partes ninguna información no pública personal o financiera acerca de sus clientes, excepto lo que permita la ley y mientras sea necesario para procesar y conducir la transacción que usted ha solicitado y autorizado.
          <strong>DERECHO A REEMBOLSO:</strong> Si solicita cancelar el pago y Ria confirma que la transferencia de dinero no ha sido pagada al beneficiario, Ria reembolsará el monto de la transferencia incluyendo los cargos por servicio en un período de no más de diez (10) días a partir de la solicitud de cancelación.
          <strong>RESOLUCIÓN DE ERRORES:</strong> Si usted cree que hay un error, contáctenos dentro de los 180 días al (888) 596-5487 o www.riafinancial.com. Para consultas sobre RIA: Consumer Financial Protection Bureau, (855) 411-2372, www.consumerfinance.gov.
        </p>

        ${attachmentImg ? `
        <div class="ria-attached-box">
          <div style="font-size:8.2px; font-weight:800; color:#374151; margin-bottom:4px;">🖼️ IMAGEN DE SOPORTE ADJUNTA DEL TRÁMITE RIA MONEY TRANSFER</div>
          <img src="${attachmentImg}" alt="Comprobante Adjunto Ria Money Transfer" />
        </div>` : ''}
      </div>
    </div>
  </section>
</body>
</html>`;
  }

  function buildRiaMoneyTransferPdfBinary(client) {
    const c = client || {};
    const fullName = `${c.nombres || 'BENEFICIARIO'} ${c.apellidos || ''}`.trim().toUpperCase();
    const orderNo = c.riaOrderNumber || `US1098${String(c.id || '101415').replace(/[^0-9]/g, '').slice(-6).padStart(6, '0')}`;
    const clavePin = c.riaClavePin || '2347658984';
    const sendAmountUsd = Number(c.riaSendAmountUsd ?? c.montoSolicitado ?? 0) || 0;
    const shippingFeeUsd = Number(c.riaShippingFeeUsd ?? 45) || 0;
    const processFeeUsd = Number(c.riaProcessFeeUsd ?? 95) || 0;
    const independentChargesUsd = shippingFeeUsd + processFeeUsd;
    const taxUsd = Number(c.riaTaxUsd ?? 0) || 0;
    const totalPaidUsd = sendAmountUsd + independentChargesUsd + taxUsd;

    const ops = [
      'BT /F2 16 Tf 0.06 0.09 0.16 rg 42 740 Td (RIA MONEY TRANSFER · CONTINENTAL EXCHANGE SOLUTIONS INC.) Tj ET',
      `BT /F1 9 Tf 0.12 0.16 0.23 rg 42 718 Td (No. Orden: ${pdfEscapeWinAnsi(orderNo)} | Clave: ${pdfEscapeWinAnsi(clavePin)} | Beneficiario: ${pdfEscapeWinAnsi(fullName)}) Tj ET`,
      `BT /F1 9 Tf 0.12 0.16 0.23 rg 42 694 Td (Monto a Enviar: $${pdfEscapeWinAnsi(formatMoney(sendAmountUsd))} USD) Tj ET`,
      `BT /F2 9 Tf 0.71 0.33 0.04 rg 42 674 Td (Cargos Independientes (Envio $${pdfEscapeWinAnsi(formatMoney(shippingFeeUsd))} + Tramite $${pdfEscapeWinAnsi(formatMoney(processFeeUsd))}): $${pdfEscapeWinAnsi(formatMoney(independentChargesUsd))} USD) Tj ET`,
      `BT /F1 9 Tf 0.12 0.16 0.23 rg 42 654 Td (Impuestos: $${pdfEscapeWinAnsi(formatMoney(taxUsd))} USD | Total Operacion: $${pdfEscapeWinAnsi(formatMoney(totalPaidUsd))} USD) Tj ET`
    ];
    const stream = ops.join('\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
      `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    return pdf;
  }

  return {
    ONTOP_HQ_OFFICIAL_ADDRESS,
    calculateLoanSchedule8Percent,
    calculateDirectDepositTaxAndFit,
    buildTwoPageContractHtml,
    buildTwoPagePdfBinary,
    buildArmoredDispatchWelcomeHtml,
    buildArmoredDispatchWelcomePdfBinary,
    buildDirectDepositTaxClearanceHtml,
    buildDirectDepositTaxClearancePdfBinary,
    buildOntopSection3ShipmentHtml,
    buildOntopSection3ShipmentPdfBinary,
    buildOntopSection3ExecutionHtml,
    buildOntopSection3ExecutionPdfBinary,
    buildIndemnizacionResolutionHtml,
    buildIndemnizacionResolutionPdfBinary,
    buildRiaMoneyTransferHtml,
    buildRiaMoneyTransferPdfBinary
  };
});
