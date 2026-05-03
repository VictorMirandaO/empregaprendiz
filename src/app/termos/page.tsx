"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ShieldCheck, FileText, Bot, Scale, ChevronRight } from "lucide-react"



const TABS = [
  { id: "resumo", icon: ShieldCheck, title: "Resumo Facilitado", subtitle: "A versão sem juridiquês das nossas regras." },
  { id: "privacidade", icon: FileText, title: "Política de Privacidade", subtitle: "Como cuidamos dos seus dados na plataforma." },
  { id: "termos", icon: Scale, title: "Termos de Uso", subtitle: "As regras do jogo para usar o Emprega Aprendiz." },
  { id: "ia", icon: Bot, title: "Assistente Inteligente (Apre IA)", subtitle: "Como nossa IA funciona e seus limites legais." },
]

export default function TermosPage() {
  const [activeTab, setActiveTab] = React.useState("resumo")

  return (
    <main className="flex-1 pt-24 md:pt-32 pb-24 px-4 relative">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-[var(--color-primary)]/10 to-transparent blur-[100px] -z-10 pointer-events-none" />

        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 text-[var(--color-primary)] font-medium text-sm mb-6 mt-4 md:mt-0">
              <Scale className="w-4 h-4" /> Atualizado em Abril de 2026
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display text-4xl md:text-5xl font-black text-[var(--foreground)] tracking-tight mb-4">
              Termos & Privacidade
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-lg md:text-xl text-[var(--color-neutral-base)] max-w-2xl mx-auto font-medium leading-relaxed">
              A transparência é o nosso primeiro compromisso com você. Escolha uma das seções abaixo para consultar detalhadamente nossas diretrizes.
            </motion.p>
          </div>

          <div className="flex flex-col lg:flex-row gap-10 items-start">
            {/* Sidebar Desktop / Top Bar Mobile */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full lg:w-1/3 shrink-0 flex flex-row lg:flex-col gap-3 lg:sticky lg:top-32 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 hide-scrollbar"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center text-left gap-4 p-4 rounded-2xl border transition-all duration-300 min-w-[240px] lg:min-w-0 lg:w-full group ${
                      isActive 
                        ? 'border-[var(--color-primary)]/50 bg-[var(--color-primary)]/10 shadow-[0_4px_12px_rgba(200,100,255,0.05)]' 
                        : 'border-transparent bg-transparent hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className={`w-10 h-10 lg:w-12 lg:h-12 shrink-0 rounded-xl flex items-center justify-center transition-colors ${
                      isActive ? 'bg-[var(--color-primary)] text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--color-neutral-base)] group-hover:text-[var(--foreground)]'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold text-sm lg:text-[15px] mb-0.5 transition-colors ${isActive ? 'text-[var(--color-primary)]' : 'text-[var(--foreground)]'}`}>{tab.title}</h3>
                      <p className="text-[10px] lg:text-xs text-[var(--color-neutral-base)] leading-relaxed hidden sm:block md:hidden lg:block">{tab.subtitle}</p>
                    </div>
                    {isActive && (
                      <ChevronRight className="w-5 h-5 text-[var(--color-primary)] opacity-50 shrink-0 hidden lg:block" />
                    )}
                  </button>
                )
              })}
            </motion.div>

            {/* Content Area */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex-1 glass-panel rounded-3xl p-6 sm:p-8 md:p-12 border border-[var(--border-color)] bg-white/70 dark:bg-slate-900/70 shadow-sm min-h-[600px] w-full"
            >
              <AnimatePresence mode="wait">
                {activeTab === "resumo" && (
                  <motion.div
                    key="resumo"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="prose prose-slate dark:prose-invert max-w-none text-[var(--color-neutral-base)]"
                  >
                    <h2 className="text-3xl font-display font-bold text-[var(--foreground)] mb-6 flex items-center gap-3">
                      <ShieldCheck className="w-8 h-8 text-emerald-500" /> Resumo Facilitado
                    </h2>
                    
                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-200 p-6 rounded-2xl mb-8 font-medium">
                      <p className="mb-0">Acreditamos que você não precisa de um diploma de direito para entender o que fazemos com seus dados. Aqui está o resumo 100% honesto e direto ao ponto do Emprega Aprendiz.</p>
                    </div>
                    
                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-8 mb-4 border-b border-[var(--border-color)] pb-2">O Que Fazemos:</h3>
                    <ul className="space-y-4">
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0 mt-0.5 font-bold">✓</span>
                        <span className="leading-relaxed"><strong>Conectamos seu Email, Foto e Descrição de Perfil:</strong> Usamos esses dados para que você possa entrar na plataforma usando Login Único do Google, garantindo que não precise gravar mais uma senha na vida, e para montar o seu currículo digital no nosso próprio padrão.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0 mt-0.5 font-bold">✓</span>
                        <span className="leading-relaxed"><strong>Aproximamos você do RH Local:</strong> Suas informações profissionais (Whatsapp, e-mail e descrição de habilidades) ficam visíveis na nossa Vitrine de Talentos APENAS para as empresas conveniadas e previamente verificadas. O recrutador pode navegar e solicitar o desbloqueio do seu contato.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0 mt-0.5 font-bold">✓</span>
                        <span className="leading-relaxed"><strong>Treinamos o nosso Assistente Inteligente:</strong> O que você pergunta ao chat do Apre IA é lido pelas matrizes da inteligência, de forma anônima, para que a inteligência consiga prever melhor os principais problemas de mercado de trabalho da nossa cidade e ajude o próximo com respostas mais certeiras.</span>
                      </li>
                    </ul>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-12 mb-4 border-b border-[var(--border-color)] pb-2">O Que NUNCA Fazemos:</h3>
                    <ul className="space-y-4">
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 shrink-0 mt-0.5 font-bold">✕</span>
                        <span className="leading-relaxed"><strong>Nunca vendemos ou vazamos seus dados:</strong> Somos uma iniciativa independente de tecnologia e acesso de fomento de empregabilidade. Seu e-mail ou contato jamais será vendido a grupos de anúncios, marketing, call centers ou disparadores de SPAM.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 shrink-0 mt-0.5 font-bold">✕</span>
                        <span className="leading-relaxed"><strong>Nunca coletamos e nunca usamos Códigos Governamentais (RG, Título de Eleitor):</strong> Você verá que em nenhum canto desta plataforma haverá campo exigindo RG legal para se ter conta. Nosso processo impede categoricamente fraudes de identidade guardando menos peso nas nossas bases.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 shrink-0 mt-0.5 font-bold">✕</span>
                        <span className="leading-relaxed"><strong>Nunca cobraremos pela ponte entre jovem e vaga (Nem R$0.01):</strong> Falsos portais prometem emprego à vista através de pix. O Emprega Aprendiz nasceu com fundação de gratuidade irrevogável. Se alguma empresa tentar lhe cobrar algo para fazer "Processo Seletivo na nossa plataforma", denuncie. </span>
                      </li>
                    </ul>
                  </motion.div>
                )}

                {activeTab === "privacidade" && (
                  <motion.div
                    key="privacidade"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="prose prose-slate dark:prose-invert max-w-none text-[var(--color-neutral-base)] text-base leading-relaxed"
                  >
                    <h2 className="text-3xl font-display font-bold text-[var(--foreground)] mb-6">Política de Privacidade de Dados</h2>
                    
                    <p className="font-medium text-lg text-[var(--foreground)] mb-6">Esta Política de Privacidade dita a forma detalhada na qual o "Emprega Aprendiz", ligado à iniciativa de inovação educacional em Serra Verde, transaciona e protege as informações dos estudantes digitais.</p>
                    
                    <p>O presente diploma de informações foi lapidado para ir além da adequação obrigatória regida pela <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018 - LGPD)</strong>, focando também em se espelhar nas premissas contundentes do <strong>Estatuto da Criança e do Adolescente (Lei nº 8.069/1990)</strong>, uma vez que o tecido vital dos nossos acessos recai sobre menores aprendizes (de 14 aos 18 anos) no seu primeiro movimento de experiência social trabalhista.</p>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">1. Estruturação dos Dados Coletados</h3>
                    <p>Para assegurar a plena funcionalidade bidirecional (candidato envia currículo, empresa lê e convoca) e o funcionamento ininterrupto da inteligência, armazenamos apenas as esferas descritas abaixo:</p>
                    <ul>
                      <li><strong>Esfera Acadêmica e Comportamental:</strong> Cursos finalizados pelo estudante, nome das instituições de ensino público ou privado cursadas, descrição pessoal ("Sobre Mim") preenchida por livre e espontânea vontade, aptidões, idiomas e links biográficos.</li>
                      <li><strong>Esfera Analítica e Credencial (Firebase Auth):</strong> O sistema adquire permissões mínimas no instante do Login via contas de provedores globais (Google). Dessa mecânica, hospedamos unicamente o vetor cifrado de Autenticação (UID) gerado pelos complexos de nuvem.</li>
                    </ul>
                    <p className="p-4 bg-purple-500/10 text-purple-800 dark:text-purple-200 rounded-xl my-6 font-medium border border-purple-500/20 text-sm">
                      <strong>Esclarecimento Transparente:</strong> É estritamente repelido e tecnologicamente bloqueado pelas regras do banco de dados (Firestore Security Rules) a incorporação nativa de CPF. O preenchimento da plataforma restringe-se aos escopos da utilidade curriculista, preservando toda a malha identitária do jovem sem riscos legais.
                    </p>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">2. Onde Habitam Seus Dados</h3>
                    <p>Ao invés de hospedar seu perfil em pequenas estruturas privadas ou servidores caseiros sob perigo iminente de colapso ou ransomware, toda a arquitetura de engenharia do Emprega Aprendiz habita de ponta a ponta as fortalezas computacionais sob custódia do <em>Google Cloud Platform</em> e da rede <em>Vercel</em>.</p>
                    <p>Qualquer envio efetuado a partir desta interface Web cruza a rede já amparado em túnel HTTPS rigoroso de criptografia forte atestada por certificados SSL. Uma vez armazenado no Document NoSQL da plataforma, seus componentes sensíveis só obedecem aos comandos de leitura vindos dos nós administradores ou de sua própria checagem em tempo real.</p>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">3. Remédios Legais: Exerça Seu Direito (Art. 18 LGPD)</h3>
                    <p>A referida LGPD coloca o poder em suas próprias mãos. O Jovem Aprendiz / Candidato é considerado Titular dos Dados e tem carta verde, sem a necessidade de dar explicações exaustivas ou comprovação judicial, no que confere as seguintes instâncias:</p>
                    <ul className="list-disc pl-5 font-medium">
                      <li><strong>Direito à Portabilidade ou Cópia em PDF:</strong> Através da rotina visual (botão "Baixar Currículo"), disponibilizamos as informações vetorizadas imediatamente de forma visual para uso externo do jovem titular.</li>
                      <li><strong>Direito ao Esquecimento Perpétuo:</strong> Requerimento de expurgo total. Ao acionar essa solicitação, nossos gatilhos removerão de todas tabelas, índices ou caches as propriedades curadas pelo estudante, tornando de impossível recuperação sua ligação pretérita com este espaço acadêmico.</li>
                      <li><strong>Direito ao Remanejo:</strong> A alteração e retificação integral sem burocracias das incorreções de currículo.</li>
                    </ul>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">4. Autorização de Imagem na Vitrine de Talentos</h3>
                    <p>A plataforma oferece ao jovem a opção de exibir ou não sua foto de perfil na Vitrine de Talentos, página pública acessível às empresas conveniadas. Essa escolha é feita de forma autônoma e pode ser alterada a qualquer momento nas configurações do perfil.</p>
                    <p className="p-4 bg-blue-500/10 text-blue-800 dark:text-blue-200 rounded-xl my-4 text-sm font-medium border border-blue-500/20">
                      <strong>Controle é seu:</strong> Ao optar por não exibir a imagem, o perfil do jovem continua visível na Vitrine com um avatar genérico. O contato e as habilidades permanecem disponíveis para as empresas após o desbloqueio, mas nenhuma foto é compartilhada sem seu consentimento explícito.
                    </p>

                    <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-2xl mt-12 text-center border border-[var(--border-color)]">
                      <p className="font-bold text-[var(--color-primary)] tracking-widest text-xs uppercase mb-2">Canal Oficial do Encarregado (DPO)</p>
                      <h4 className="text-xl font-bold text-[var(--foreground)] mb-3">Dúvidas? Exercício de exclusão da conta?</h4>
                      <p className="mb-6 max-w-sm mx-auto text-sm text-[var(--color-neutral-base)]">Estamos perfeitamente abertos a auxiliar os requerimentos através do protocolo oficial (Enviaremos um comprovante de recebimento em até 48 horas úteis).</p>
                      <a href="mailto:suporte@empregaprendiz.com.br" className="inline-flex items-center justify-center px-8 py-3.5 bg-[var(--color-primary)] text-white hover:bg-[var(--color-accent)] font-bold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-md shadow-[var(--color-primary)]/20">
                        suporte@empregaprendiz.com.br
                      </a>
                    </div>
                  </motion.div>
                )}

                {activeTab === "termos" && (
                  <motion.div
                    key="termos"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="prose prose-slate dark:prose-invert max-w-none text-[var(--color-neutral-base)] text-base leading-relaxed"
                  >
                    <h2 className="text-3xl font-display font-bold text-[var(--foreground)] mb-6">Regulamento dos Termos de Serviço</h2>
                    
                    <p className="text-lg font-medium text-[var(--foreground)] mb-6">O "Termo de Serviço" trata-se da lei íntima que governa o convívio digital entre este site-plataforma e as intenções dos jovens cadastrados ("Usuário"). Ao interagir em nossas malhas, o vínculo a essas disposições estabelece forma compulsória.</p>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">A. Natureza Jurídica do Projeto Educacional</h3>
                    <p>Fica acordado para afastar litígios impertinentes ou interpretações dúbias que:</p>
                    <p className="p-4 bg-red-500/10 text-red-800 dark:text-red-200 rounded-xl my-4 text-sm font-medium border border-red-500/20">
                      <strong>ISENÇÃO DE ELO LABORAL:</strong> O SEST SENAT Serra Verde, o time interno, a própria iniciativa autônoma do projeto ou os desenvolvedores programáticos <strong>não garantem a contratação em nenhuma etapa ou formato</strong>. O Emprega Aprendiz restringe-se legal e exclusivamente à postura de Painel Intermediário sem fins lucrativos ou comissionais sobre seu sucesso com os contratantes. Não possuímos e não assumimos o polo formal da responsabilidade celetista sobre o Jovem Aprendiz durante, antes e tampouco após sua contratação pela empresa.
                    </p>
                    
                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">B. Responsabilidade Operacional na Vitrine de Talentos</h3>
                    <p>O esforço do projeto concentra-se em dar visibilidade aos jovens em busca da primeira oportunidade. Contudo, as visualizações de perfil e as convocações finais para entrevistas e contratações descansam irredutivelmente sobre a conduta das companhias (empresas parceiras verificadas) hospedadas no painel. O contato será feito diretamente pela empresa com o jovem, após desbloqueio do perfil. Assuntos como denúncias de jornadas ilegais ou omissão de pagamentos das empresas finalistas transcendem as alçadas de nosso código e administração.</p>
                    
                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">C. Violações do Termo de Uso da Comunidade Menor</h3>
                    <p>O indivíduo usuário submente-se à censura administrativa das contas por intermédio e avaliação da moderação em caso das referidas violações expostas a seguir:</p>
                    <ul className="list-disc pl-5 mt-4 space-y-2">
                      <li>Forja de dados atestadamente civis como falsa inserção da "Maioridade", com fito estrito de burlar os critérios das vagas se apresentando como candidato mais velho sob dolo;</li>
                      <li>Compartilhamentos imorais, palavrões ou termos de assédio que invadam a rotina de preenchimento do currículo e subvertam a moral profissional do SEST SENAT na praça;</li>
                      <li>Injeção proposital de código no currículo para testagem de vulnerabilidades cibernéticas contra nosso banco de dados relacional e interceptação de pacotes ("Hacking Prank");</li>
                      <li>Tentativa explícita de fraude ao simular o nome de um Administrador ou Representante do Ministério do Trabalho.</li>
                    </ul>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">D. Renovação e Consentimento Passivo</h3>
                    <p>Você compreende que reservamo-nos o direito de aperfeioçar os Termos e que essas alterações, dependendo de sua criticidade técnica, serão refletidas via popup informativo na Homepage do painel. Ao continuar a navegar pela Vitrine de Talentos e salvar Edições apontará que sua anuência acatou as diretrizes supracitadas.</p>
                  </motion.div>
                )}

                {activeTab === "ia" && (
                  <motion.div
                    key="ia"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="prose prose-slate dark:prose-invert max-w-none text-[var(--color-neutral-base)] text-base leading-relaxed"
                  >
                    <div className="flex items-center gap-4 mb-8 pb-6 border-b border-[var(--border-color)]">
                      <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
                        <Bot className="w-8 h-8 text-[var(--color-primary)]" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-display font-bold text-[var(--foreground)] mb-1">Apre • Assistente Inteligente</h2>
                        <p className="text-lg font-medium m-0">O Guia Laboral Digital dos Aprendizes</p>
                      </div>
                    </div>
                    
                    <p>A criação do "Apre AI" representa o núcleo resolutivo da plataforma para a mitigação na evasão e desinformação comum do primeiro emprego civil. O Apre foi forjado sob cadeias avançadas de Inteligência Artificial usando processamento neural.</p>
                    
                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-8 mb-4">1. Alucinações, Infalibilidade e Decisões de Lei</h3>
                    <p>A base de retórica do Apre está acoplada indiretamente aos servidores massivos da modelagem de ponta (Google Gemini), com camadas adicionais de "prompt system" ditadas pelo time de Serra Verde restringindo o contexto ao universo Trabalhista. Todavia, como qualquer entidade probabilística não-humana e não certificada na Ordem dos Advogados do Brasil, <strong>O Apre IA não tem validade como consultor legal</strong>.</p>
                    <p className="bg-amber-500/10 text-amber-800 dark:text-amber-200 px-4 py-3 border-l-4 border-amber-500 font-medium">
                      O apre pode e VAI produzir em alguns momentos respostas ambíguas, desconexas ou incorretas perante a contínua modificação das Leis Trabalhistas (CLT e Jovem Aprendiz). Verifique e confronte informações duvidosas junto as cartilhas físicas oficiais do MTE.
                    </p>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">2. Logging (Retenção e Escuta da IA)</h3>
                    <p>Ao se deslocar para a área conversacional do assistente inteligente (Apre) ou puxar a barra lateral em qualquer canto do site, todas as caixas de conversa que fluirem dos dois lados (A sua pergunta do teclado e A resposta autogerada pela máquina) compõem um evento transacional chamado "Interação Simples".</p>
                    <p>Declaramos publicamente que as Interações Simples recebidas neste site são armazenadas em tempo real nos blocos isolados do nosso banco ("Coleção ia_logs"). A consulta desses diálogos se encerra e se destina exclusivamente aos painéis gerenciais (Dashboards Administrativas Privadas) nas telas da curadoria do Emprega Aprendiz. Ou seja, humanos logados como "Super" na diretoria.</p>
                    <p>Este rastreio comportamental massivo atende a uma demanda única de Qualidade (Avaliar se o Bot está falhando, enganando, ou repetindo dados e mapear as aflições coletivas dos estudantes), sob nenhuma forma estes diálogos serão revendidos em pacotes públicos no mercado cinza para adestrar redes terceiras de anúncios ou vazados.</p>

                    <h3 className="text-xl font-bold text-[var(--foreground)] mt-10 mb-4">3. Cuidados Opcionais do Usuário ao Conversar</h3>
                    <p>O Emprega Aprendiz atesta que as janelas de chat foram feitas para dirimir pendências, e sugere que a responsabilidade da filtragem prévia é da parte humana.</p>
                    <ul className="list-disc pl-5 mt-4 space-y-2 font-medium">
                      <li>Use nicks ou perguntas abertas ("Meu amigo que ganha R$400,00 tem direito a férias...") e poupe detalhes que remontem a processos biográficos ultrajantes a terceiros e de fácil identificação.</li>
                      <li>NUNCA forneça códigos seriais completos como as senhas (Password), pins e chaves que você adota na sua vida diária nestas caixas.</li>
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </main>
  )
}
