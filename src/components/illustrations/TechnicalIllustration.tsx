import type { IllustrationId } from '../../types/knowledge';

interface TechnicalIllustrationProps {
  id: IllustrationId;
  title?: string;
}

const CAPTIONS: Record<IllustrationId, string> = {
  'split-geral': 'Diagrama conceitual das unidades interna e externa',
  evaporadora: 'Componentes principais da unidade evaporadora (vista esquemática)',
  condensadora: 'Circulação de ar e área livre da unidade condensadora',
  'fluxo-ar': 'Padrão de retorno e descarga de ar livre de obstáculos',
  drenagem: 'Escoamento de condensado com queda contínua e sem dobras',
  sensores: 'Pontos conceituais de monitoramento térmico (varia por modelo)',
  identificacao: 'Localização típica da etiqueta de modelo, tensão e fluido',
  'seguranca-nr': 'Verificação obrigatória de segurança elétrica e em altura',
};

export function TechnicalIllustration({ id, title }: TechnicalIllustrationProps) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-theme bg-[#091D30]">
      <div className="p-2.5 sm:p-3">
        <svg
          viewBox="0 0 420 190"
          role="img"
          aria-label={title || CAPTIONS[id]}
          className="h-auto w-full select-none"
        >
          {/* Fundo técnico sutil */}
          <rect x="0" y="0" width="420" height="190" rx="12" fill="#091D30" />
          <defs>
            <pattern id="techGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E3A5F" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="420" height="190" rx="12" fill="url(#techGrid)" opacity="0.55" />

          {id === 'split-geral' && (
            <g>
              {/* Evaporadora */}
              <rect x="24" y="42" width="142" height="62" rx="10" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              <line x1="36" y1="60" x2="154" y2="60" stroke="#0EA5E9" strokeWidth="1.5" strokeDasharray="4 3" />
              <rect x="34" y="84" width="122" height="10" rx="3" fill="#091D30" stroke="#38BDF8" strokeWidth="1.2" />
              <text x="95" y="32" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">EVAPORADORA (UI)</text>
              <text x="95" y="76" textAnchor="middle" fill="#CBD5E1" fontSize="9.5">Retira calor interno</text>
              {/* Parede */}
              <rect x="200" y="18" width="14" height="154" fill="#1E3A5F" stroke="#475569" strokeWidth="1" />
              <text x="207" y="183" textAnchor="middle" fill="#94A3B8" fontSize="8">PAREDE</text>
              {/* Tubulação + Interligação */}
              <path d="M166 86 L248 86 L248 112 L268 112" fill="none" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M166 95 L238 95 L238 124 L268 124" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
              <text x="207" y="76" textAnchor="middle" fill="#E2E8F0" fontSize="8.5" fontWeight="600">Linhas + Sinal</text>
              {/* Dreno */}
              <path d="M140 104 L140 148 L195 148" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
              <text x="115" y="152" textAnchor="end" fill="#22C55E" fontSize="9" fontWeight="600">Dreno</text>
              {/* Condensadora */}
              <rect x="268" y="64" width="128" height="90" rx="8" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              <circle cx="316" cy="109" r="30" fill="#091D30" stroke="#0EA5E9" strokeWidth="2" />
              <circle cx="316" cy="109" r="8" fill="#38BDF8" />
              <path d="M316 83 L324 102 L316 109 L308 102 Z" fill="#0EA5E9" opacity="0.85" />
              <path d="M342 109 L323 117 L316 109 L323 101 Z" fill="#0EA5E9" opacity="0.85" />
              <path d="M316 135 L308 116 L316 109 L324 116 Z" fill="#0EA5E9" opacity="0.85" />
              <path d="M290 109 L309 101 L316 109 L309 117 Z" fill="#0EA5E9" opacity="0.85" />
              <rect x="358" y="80" width="26" height="58" rx="4" fill="#091D30" stroke="#475569" strokeWidth="1" />
              <text x="332" y="54" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">CONDENSADORA (UE)</text>
              <text x="332" y="170" textAnchor="middle" fill="#CBD5E1" fontSize="9">Rejeita calor externo</text>
            </g>
          )}

          {id === 'evaporadora' && (
            <g>
              <rect x="55" y="28" width="250" height="122" rx="14" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              {/* Filtro */}
              <rect x="74" y="42" width="142" height="14" rx="4" fill="#0EA5E9" opacity="0.3" stroke="#38BDF8" strokeWidth="1.5" />
              <text x="314" y="52" fill="#38BDF8" fontSize="10" fontWeight="700">1. Filtro de ar</text>
              <line x1="216" y1="49" x2="308" y2="49" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 2" />
              {/* Serpentina */}
              <rect x="78" y="64" width="128" height="28" rx="4" fill="#091D30" stroke="#0EA5E9" strokeWidth="1.5" />
              <path d="M90 70 V86 M106 70 V86 M122 70 V86 M138 70 V86 M154 70 V86 M170 70 V86 M186 70 V86" stroke="#38BDF8" strokeWidth="2" />
              <text x="314" y="81" fill="#E2E8F0" fontSize="10" fontWeight="700">2. Serpentina</text>
              <line x1="206" y1="78" x2="308" y2="78" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
              {/* Turbina */}
              <circle cx="142" cy="112" r="14" fill="#091D30" stroke="#0EA5E9" strokeWidth="2" />
              <text x="314" y="115" fill="#E2E8F0" fontSize="10" fontWeight="700">3. Turbina</text>
              <line x1="158" y1="112" x2="308" y2="112" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
              {/* Bandeja / Dreno */}
              <rect x="78" y="132" width="175" height="10" rx="3" fill="#22C55E" opacity="0.35" stroke="#22C55E" strokeWidth="1.5" />
              <text x="314" y="141" fill="#22C55E" fontSize="10" fontWeight="700">4. Bandeja / Dreno</text>
              <line x1="253" y1="137" x2="308" y2="137" stroke="#22C55E" strokeWidth="1" strokeDasharray="3 2" />
              {/* Receptor IR */}
              <rect x="260" y="76" width="28" height="18" rx="4" fill="#F59E0B" opacity="0.25" stroke="#F59E0B" strokeWidth="1.5" />
              <text x="274" y="106" textAnchor="middle" fill="#F59E0B" fontSize="8.5" fontWeight="700">IR/Display</text>
              <text x="180" y="172" textAnchor="middle" fill="#94A3B8" fontSize="9">Diagrama esquemático — detalhes variam por fabricante</text>
            </g>
          )}

          {id === 'condensadora' && (
            <g>
              {/* Corpo */}
              <rect x="115" y="42" width="185" height="106" rx="10" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              {/* Hélice */}
              <circle cx="178" cy="95" r="38" fill="#091D30" stroke="#0EA5E9" strokeWidth="2" />
              <circle cx="178" cy="95" r="9" fill="#38BDF8" />
              <path d="M178 60 L190 88 L178 95 L166 88 Z" fill="#0EA5E9" />
              <path d="M213 95 L185 107 L178 95 L185 83 Z" fill="#0EA5E9" />
              <path d="M178 130 L166 102 L178 95 L190 102 Z" fill="#0EA5E9" />
              <path d="M143 95 L171 83 L178 95 L171 107 Z" fill="#0EA5E9" />
              {/* Compressor área */}
              <rect x="234" y="58" width="52" height="74" rx="6" fill="#091D30" stroke="#475569" strokeWidth="1.5" />
              <text x="260" y="92" textAnchor="middle" fill="#CBD5E1" fontSize="8.5" fontWeight="700">ÁREA</text>
              <text x="260" y="104" textAnchor="middle" fill="#CBD5E1" fontSize="8.5" fontWeight="700">COMP.</text>
              {/* Setas de admissão / descarga */}
              <path d="M178 14 L178 36" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
              <polygon points="178,39 172,30 184,30" fill="#22C55E" />
              <text x="178" y="12" textAnchor="middle" fill="#22C55E" fontSize="9" fontWeight="700">ENTRADA DE AR LIVRE</text>

              <path d="M38 95 L98 95" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <polygon points="32,95 43,89 43,101" fill="#38BDF8" />
              <text x="66" y="83" textAnchor="middle" fill="#38BDF8" fontSize="8.5" fontWeight="700">DESCARGA</text>
              <text x="66" y="112" textAnchor="middle" fill="#94A3B8" fontSize="8">sem bloqueio</text>

              <path d="M312 95 L380 95" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
              <text x="352" y="83" textAnchor="middle" fill="#F59E0B" fontSize="8.5" fontWeight="700">FOLGA</text>
              <text x="352" y="110" textAnchor="middle" fill="#94A3B8" fontSize="8">ver manual</text>

              <text x="208" y="170" textAnchor="middle" fill="#CBD5E1" fontSize="9">
                Distâncias mínimas variam por modelo — consulte o manual do fabricante
              </text>
            </g>
          )}

          {id === 'fluxo-ar' && (
            <g>
              <rect x="44" y="42" width="144" height="58" rx="10" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              <text x="116" y="75" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">Evaporadora</text>
              {/* Retorno topo */}
              <path d="M116 14 L116 36" stroke="#22C55E" strokeWidth="2.5" />
              <polygon points="116,40 110,30 122,30" fill="#22C55E" />
              <text x="195" y="25" fill="#22C55E" fontSize="9.5" fontWeight="700">Retorno (ar ambiente)</text>
              {/* Descarga frente */}
              <path d="M150 104 L212 140" stroke="#38BDF8" strokeWidth="2.5" />
              <polygon points="218,144 206,144 212,133" fill="#38BDF8" />
              <path d="M112 104 L145 148" stroke="#0EA5E9" strokeWidth="2" />
              <text x="228" y="150" fill="#38BDF8" fontSize="9.5" fontWeight="700">Ar climatizado</text>
              {/* Alerta obstrução */}
              <rect x="292" y="54" width="96" height="66" rx="8" fill="#DC2626" opacity="0.18" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="5 3" />
              <text x="340" y="80" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontWeight="700">EVITAR</text>
              <text x="340" y="95" textAnchor="middle" fill="#CBD5E1" fontSize="8.5">cortinas, móveis</text>
              <text x="340" y="108" textAnchor="middle" fill="#CBD5E1" fontSize="8.5">e filtros sujos</text>
              <text x="210" y="176" textAnchor="middle" fill="#94A3B8" fontSize="9">Baixo fluxo favorece congelamento e queda de rendimento</text>
            </g>
          )}

          {id === 'drenagem' && (
            <g>
              {/* Evaporadora nivelada */}
              <rect x="34" y="34" width="140" height="54" rx="8" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              <text x="104" y="58" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">Evaporadora</text>
              <text x="104" y="74" textAnchor="middle" fill="#22C55E" fontSize="8.5" fontWeight="700">Nivelada (ver manual)</text>
              {/* Linha correta */}
              <path d="M174 78 L345 112" fill="none" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
              <polygon points="354,114 342,106 340,118" fill="#22C55E" />
              <text x="268" y="82" textAnchor="middle" fill="#22C55E" fontSize="9.5" fontWeight="700">CORRETO: queda contínua</text>
              {/* Linha incorreta */}
              <path d="M174 128 Q230 162 275 128 T348 138" fill="none" stroke="#DC2626" strokeWidth="3.5" strokeDasharray="6 4" />
              <text x="262" y="168" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontWeight="700">EVITAR: dobra, barriga ou ponta submersa</text>
              <circle cx="366" cy="116" r="10" fill="#22C55E" opacity="0.25" stroke="#22C55E" strokeWidth="1.5" />
              <text x="382" y="120" fill="#22C55E" fontSize="9" fontWeight="700">Livre</text>
            </g>
          )}

          {id === 'sensores' && (
            <g>
              {/* UI */}
              <rect x="28" y="42" width="150" height="84" rx="10" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              <text x="103" y="60" textAnchor="middle" fill="#38BDF8" fontSize="10" fontWeight="700">UNIDADE INTERNA</text>
              <circle cx="64" cy="86" r="9" fill="#0EA5E9" opacity="0.3" stroke="#38BDF8" strokeWidth="2" />
              <text x="120" y="89" textAnchor="middle" fill="#E2E8F0" fontSize="8.8">Sensor Ambiente</text>
              <circle cx="64" cy="110" r="9" fill="#F59E0B" opacity="0.3" stroke="#F59E0B" strokeWidth="2" />
              <text x="120" y="113" textAnchor="middle" fill="#E2E8F0" fontSize="8.8">Sensor Serpentina</text>
              {/* UE */}
              <rect x="242" y="42" width="150" height="84" rx="10" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              <text x="317" y="60" textAnchor="middle" fill="#38BDF8" fontSize="10" fontWeight="700">UNIDADE EXTERNA</text>
              <circle cx="278" cy="86" r="9" fill="#22C55E" opacity="0.3" stroke="#22C55E" strokeWidth="2" />
              <text x="334" y="89" textAnchor="middle" fill="#E2E8F0" fontSize="8.8">Ambiente / Trocador</text>
              <circle cx="278" cy="110" r="9" fill="#DC2626" opacity="0.3" stroke="#DC2626" strokeWidth="2" />
              <text x="334" y="113" textAnchor="middle" fill="#E2E8F0" fontSize="8.8">Descarga (Inverter)</text>
              <line x1="178" y1="84" x2="242" y2="84" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
              <text x="210" y="74" textAnchor="middle" fill="#F59E0B" fontSize="8" fontWeight="700">Comunicação</text>
              <rect x="44" y="142" width="332" height="32" rx="8" fill="#F59E0B" opacity="0.16" stroke="#F59E0B" strokeWidth="1.2" />
              <text x="210" y="162" textAnchor="middle" fill="#FDE68A" fontSize="9" fontWeight="700">
                Curvas NTC e tensões variam por modelo — não use valores universais
              </text>
            </g>
          )}

          {id === 'identificacao' && (
            <g>
              <rect x="34" y="34" width="146" height="90" rx="10" fill="#163249" stroke="#38BDF8" strokeWidth="2" />
              <text x="107" y="64" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">Unidade Interna</text>
              <rect x="148" y="68" width="24" height="36" rx="3" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.5" />
              <text x="107" y="108" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontWeight="600">Etiqueta na lateral →</text>

              <rect x="214" y="34" width="174" height="106" rx="8" fill="#0F2942" stroke="#F59E0B" strokeWidth="2" />
              <text x="301" y="54" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="700">DADOS OBRIGATÓRIOS</text>
              <text x="228" y="76" fill="#E2E8F0" fontSize="9">• Fabricante e linha</text>
              <text x="228" y="93" fill="#E2E8F0" fontSize="9">• Código completo do modelo</text>
              <text x="228" y="110" fill="#E2E8F0" fontSize="9">• Tensão / Frequência</text>
              <text x="228" y="127" fill="#38BDF8" fontSize="9" fontWeight="700">• Fluido (ex.: R-410A / R-32)</text>

              <text x="210" y="168" textAnchor="middle" fill="#94A3B8" fontSize="9">
                Fotografe sempre a etiqueta antes de consultar códigos ou pedir peças
              </text>
            </g>
          )}

          {id === 'seguranca-nr' && (
            <g>
              {/* NR-10 */}
              <rect x="28" y="34" width="172" height="114" rx="12" fill="#DC2626" opacity="0.16" stroke="#DC2626" strokeWidth="2" />
              <polygon points="114,50 138,92 90,92" fill="#DC2626" opacity="0.28" stroke="#FCA5A5" strokeWidth="2" />
              <text x="114" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800">!</text>
              <text x="114" y="114" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="800">NR-10</text>
              <text x="114" y="131" textAnchor="middle" fill="#E2E8F0" fontSize="8.8">Risco elétrico e carga</text>
              <text x="114" y="142" textAnchor="middle" fill="#E2E8F0" fontSize="8.8">residual em capacitores</text>

              {/* NR-35 */}
              <rect x="220" y="34" width="172" height="114" rx="12" fill="#F59E0B" opacity="0.16" stroke="#F59E0B" strokeWidth="2" />
              <polygon points="306,50 330,92 282,92" fill="#F59E0B" opacity="0.28" stroke="#FDE68A" strokeWidth="2" />
              <text x="306" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800">↑</text>
              <text x="306" y="114" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">NR-35</text>
              <text x="306" y="131" textAnchor="middle" fill="#E2E8F0" fontSize="8.8">Trabalho em altura acima</text>
              <text x="306" y="142" textAnchor="middle" fill="#E2E8F0" fontSize="8.8">de 2m com risco de queda</text>

              <text x="210" y="172" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontWeight="600">
                Em caso de risco não controlado, suspenda a atividade e encaminhe
              </text>
            </g>
          )}
        </svg>
      </div>
      <figcaption className="border-t border-white/10 bg-[#0E263D] px-3.5 py-2 text-[11px] font-medium text-slate-300">
        {CAPTIONS[id]}
      </figcaption>
    </figure>
  );
}
