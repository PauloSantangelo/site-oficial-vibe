
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, RotateCcw } from "lucide-react";

// IDENTIDADE VIBEMED

const FONTE_TITULO = {
  fontFamily: '"Cal Sans", Helvetica, Arial, sans-serif',
  fontWeight: 400,
} as const;

const COR = "#142C47";

// A referência mostra 3 arquétipos.
// Troque para 2 caso queira apenas primário e secundário.
const QUANTIDADE_RESULTADOS = 3;

type Id =
  | "governante"
  | "cuidador"
  | "sabio"
  | "criador"
  | "explorador"
  | "bobo"
  | "heroi"
  | "rebelde"
  | "amante"
  | "inocente"
  | "mago"
  | "comum";

type Alternativa = {
  texto: string;
  arquetipo: Id;
};

type Pergunta = {
  titulo: string;
  alternativas: Alternativa[];
};

// ========================================
// AS 12 PERGUNTAS DA REFERÊNCIA
// Textos originais das capturas enviadas.
// As associações de pontuação são provisórias.
// ========================================

const perguntas: Pergunta[] = [
  {
    titulo:
      "Quando olho para minha própria jornada de vida, o que mais me define é...",
    alternativas: [
      {
        texto: "Minha capacidade de assumir responsabilidades e guiar outros",
        arquetipo: "governante",
      },
      {
        texto: "Minha dedicação em cuidar e proteger quem amo",
        arquetipo: "cuidador",
      },
      {
        texto: "Minha busca incessante por conhecimento e compreensão",
        arquetipo: "sabio",
      },
      {
        texto: "Minha necessidade de criar e expressar minha visão única",
        arquetipo: "criador",
      },
      {
        texto: "Minha coragem de explorar o desconhecido e viver aventuras",
        arquetipo: "explorador",
      },
      {
        texto: "Minha habilidade de encontrar alegria e leveza em qualquer situação",
        arquetipo: "bobo",
      },
    ],
  },
  {
    titulo:
      "Nos momentos em que me sinto mais vivo e autêntico, eu geralmente estou...",
    alternativas: [
      {
        texto: "Liderando um projeto ou grupo em direção a um objetivo maior",
        arquetipo: "governante",
      },
      {
        texto: "Ajudando alguém a superar uma dificuldade ou cuidando de quem precisa",
        arquetipo: "cuidador",
      },
      {
        texto: "Imerso em estudos, reflexões ou discussões profundas",
        arquetipo: "sabio",
      },
      {
        texto: "Criando algo novo - arte, ideias, soluções inovadoras",
        arquetipo: "criador",
      },
      {
        texto: "Vivendo uma experiência nova ou explorando lugares desconhecidos",
        arquetipo: "explorador",
      },
      {
        texto: "Rindo, brincando e trazendo alegria para as pessoas ao meu redor",
        arquetipo: "bobo",
      },
    ],
  },
  {
    titulo:
      "Quando enfrento uma crise pessoal profunda, minha reação mais natural é...",
    alternativas: [
      {
        texto: "Tomar as rédeas e criar um plano de ação para resolver a situação",
        arquetipo: "governante",
      },
      {
        texto: "Buscar apoio emocional e oferecer o mesmo a quem está comigo",
        arquetipo: "cuidador",
      },
      {
        texto: "Analisar profundamente as causas e buscar compreender o que aconteceu",
        arquetipo: "sabio",
      },
      {
        texto: "Enfrentar o problema de frente com coragem e determinação",
        arquetipo: "heroi",
      },
      {
        texto: "Buscar uma mudança de ambiente ou perspectiva para clarear a mente",
        arquetipo: "explorador",
      },
      {
        texto: "Manter o bom humor e a fé de que tudo vai se resolver",
        arquetipo: "inocente",
      },
    ],
  },
  {
    titulo:
      "O que mais me motiva a acordar todos os dias e seguir em frente é...",
    alternativas: [
      {
        texto: "A responsabilidade que tenho com as pessoas que dependem de mim",
        arquetipo: "governante",
      },
      {
        texto: "O desejo de fazer a diferença na vida de outras pessoas",
        arquetipo: "cuidador",
      },
      {
        texto: "A curiosidade de aprender algo novo e expandir minha compreensão",
        arquetipo: "sabio",
      },
      {
        texto: "O impulso de criar e deixar algo significativo no mundo",
        arquetipo: "criador",
      },
      {
        texto: "A possibilidade de viver novas experiências e aventuras",
        arquetipo: "explorador",
      },
      {
        texto: "As conexões profundas e os momentos de amor que experimento",
        arquetipo: "amante",
      },
    ],
  },
  {
    titulo:
      "Quando penso no impacto que quero ter no mundo, vejo a mim mesmo...",
    alternativas: [
      {
        texto: "Construindo estruturas e sistemas que perdurem e beneficiem muitos",
        arquetipo: "governante",
      },
      {
        texto: "Curando feridas e aliviando o sofrimento de quem precisa",
        arquetipo: "cuidador",
      },
      {
        texto: "Revelando verdades e compartilhando conhecimento transformador",
        arquetipo: "sabio",
      },
      {
        texto: "Quebrando paradigmas e desafiando o que está errado na sociedade",
        arquetipo: "rebelde",
      },
      {
        texto: "Inspirando outros a serem mais livres e autênticos",
        arquetipo: "explorador",
      },
      {
        texto: "Trazendo mais beleza, alegria e conexão para as pessoas",
        arquetipo: "amante",
      },
    ],
  },
  {
    titulo:
      "Em meus relacionamentos mais profundos, eu me percebo como alguém que...",
    alternativas: [
      {
        texto: "Assume naturalmente o papel de protetor e provedor",
        arquetipo: "governante",
      },
      {
        texto: "Sempre coloca as necessidades do outro antes das minhas",
        arquetipo: "cuidador",
      },
      {
        texto: "Busca compreender profundamente o outro e oferecer conselhos sábios",
        arquetipo: "sabio",
      },
      {
        texto: "Valoriza intensamente a paixão, a intimidade e a conexão emocional",
        arquetipo: "amante",
      },
      {
        texto: "Precisa de espaço e liberdade, mesmo amando profundamente",
        arquetipo: "explorador",
      },
      {
        texto: "Traz leveza, humor e diversão para a relação",
        arquetipo: "bobo",
      },
    ],
  },
  {
    titulo:
      "O que me causa maior desconforto interior é quando eu...",
    alternativas: [
      {
        texto: "Perco o controle de uma situação ou me sinto impotente",
        arquetipo: "governante",
      },
      {
        texto: "Não consigo ajudar alguém que está sofrendo",
        arquetipo: "cuidador",
      },
      {
        texto: "Ajo por impulso sem pensar nas consequências",
        arquetipo: "sabio",
      },
      {
        texto: "Tenho que me conformar com regras que considero injustas",
        arquetipo: "rebelde",
      },
      {
        texto: "Me sinto preso em uma rotina sem novidade ou aventura",
        arquetipo: "explorador",
      },
      {
        texto: "Perco a fé na bondade das pessoas ou do mundo",
        arquetipo: "inocente",
      },
    ],
  },
  {
    titulo:
      "Quando estou completamente sozinho com meus pensamentos, eu costumo...",
    alternativas: [
      {
        texto: "Planejar meus próximos passos e organizar minhas metas",
        arquetipo: "governante",
      },
      {
        texto: "Pensar nas pessoas que amo e em como posso ajudá-las",
        arquetipo: "cuidador",
      },
      {
        texto: "Refletir sobre questões existenciais e o sentido da vida",
        arquetipo: "sabio",
      },
      {
        texto: "Imaginar projetos criativos e novas possibilidades",
        arquetipo: "criador",
      },
      {
        texto: "Sonhar com viagens, aventuras e experiências futuras",
        arquetipo: "explorador",
      },
      {
        texto: "Buscar algo que me divirta ou me faça rir",
        arquetipo: "bobo",
      },
    ],
  },
  {
    titulo:
      "A forma como eu naturalmente lido com regras e estruturas é...",
    alternativas: [
      {
        texto: "Respeito e valorizo regras que criam ordem e funcionam bem",
        arquetipo: "governante",
      },
      {
        texto: "Sigo regras que protegem e beneficiam as pessoas",
        arquetipo: "cuidador",
      },
      {
        texto: "Questiono regras e busco entender a lógica por trás delas",
        arquetipo: "sabio",
      },
      {
        texto: "Desafio ativamente regras que considero ultrapassadas ou injustas",
        arquetipo: "rebelde",
      },
      {
        texto: "Prefiro criar minhas próprias regras baseadas na minha visão",
        arquetipo: "criador",
      },
      {
        texto: "Não levo regras muito a sério - a vida é para ser vivida com leveza",
        arquetipo: "bobo",
      },
    ],
  },
  {
    titulo:
      "Quando reflito sobre meus maiores medos, percebo que temo...",
    alternativas: [
      {
        texto: "Perder minha posição, influência ou capacidade de liderar",
        arquetipo: "governante",
      },
      {
        texto: "Não ser capaz de proteger ou cuidar de quem amo",
        arquetipo: "cuidador",
      },
      {
        texto: "Viver na ignorância ou ser enganado por falsas verdades",
        arquetipo: "sabio",
      },
      {
        texto: "Ser comum, medíocre ou não deixar minha marca no mundo",
        arquetipo: "heroi",
      },
      {
        texto: "Ficar preso, perder minha liberdade ou ter uma vida monótona",
        arquetipo: "explorador",
      },
      {
        texto: "Perder a alegria, a esperança ou me tornar amargo",
        arquetipo: "inocente",
      },
    ],
  },
  {
    titulo:
      "O que me faz sentir que minha vida tem significado é...",
    alternativas: [
      {
        texto: "Construir algo duradouro que beneficie muitas pessoas",
        arquetipo: "governante",
      },
      {
        texto: "Saber que fiz diferença real na vida de alguém",
        arquetipo: "cuidador",
      },
      {
        texto: "Alcançar sabedoria e compreensão profunda sobre a existência",
        arquetipo: "sabio",
      },
      {
        texto: "Superar desafios e provar minha força e coragem",
        arquetipo: "heroi",
      },
      {
        texto: "Viver experiências únicas e expandir meus horizontes",
        arquetipo: "explorador",
      },
      {
        texto: "Amar profundamente e ser amado de volta",
        arquetipo: "amante",
      },
    ],
  },
  {
    titulo:
      "Se eu pudesse viver sem qualquer limitação, eu escolheria...",
    alternativas: [
      {
        texto: "Liderar grandes projetos que transformassem a sociedade",
        arquetipo: "governante",
      },
      {
        texto: "Dedicar minha vida a causas humanitárias e ao cuidado dos outros",
        arquetipo: "cuidador",
      },
      {
        texto: "Mergulhar nos mistérios do universo e alcançar iluminação",
        arquetipo: "mago",
      },
      {
        texto: "Criar obras-primas que imortalizassem minha visão",
        arquetipo: "criador",
      },
      {
        texto: "Explorar cada canto do mundo e viver mil aventuras",
        arquetipo: "explorador",
      },
      {
        texto: "Viver uma vida simples, repleta de amor e momentos de alegria",
        arquetipo: "comum",
      },
    ],
  },
];

// ========================================
// RESULTADOS
// ========================================

type Perfil = {
  id: Id;
  nome: string;
  subtitulo: string;
  descricao: string;
  forcas: string[];
  manifestacao: string;
};

// Os três primeiros perfis foram transcritos
// da captura de resultado enviada.
// Os demais têm explicações provisórias.

const perfis: Perfil[] = [
  {
    id: "cuidador",
    nome: "Cuidador",
    subtitulo: "O Protetor Compassivo",
    descricao:
      "Você é movido pelo desejo genuíno de ajudar e proteger os outros. Sua empatia e generosidade são suas maiores forças.",
    forcas: [
      "Compaixão profunda",
      "Dedicação aos outros",
      "Paciência",
      "Capacidade de nutrir",
    ],
    manifestacao:
      "Você coloca as necessidades dos outros antes das suas e encontra realização em cuidar e apoiar pessoas. Cria ambientes acolhedores onde todos se sentem seguros.",
  },
  {
    id: "governante",
    nome: "Governante",
    subtitulo: "O Líder Nato",
    descricao:
      "Você possui uma habilidade natural para liderar e organizar. Busca criar ordem, estabilidade e prosperidade ao seu redor.",
    forcas: [
      "Visão estratégica",
      "Tomada de decisão assertiva",
      "Organização e planejamento",
      "Responsabilidade",
    ],
    manifestacao:
      "Você naturalmente assume posições de liderança e se sente responsável por guiar e proteger aqueles ao seu redor. Busca criar estruturas e sistemas que funcionem de forma eficiente.",
  },
  {
    id: "heroi",
    nome: "Herói",
    subtitulo: "O Guerreiro Corajoso",
    descricao:
      "Você é movido pela coragem e determinação para superar obstáculos e provar seu valor através de ações corajosas.",
    forcas: [
      "Coragem inabalável",
      "Determinação",
      "Competitividade saudável",
      "Capacidade de superação",
    ],
    manifestacao:
      "Você enfrenta desafios de frente e não recua diante de dificuldades. Inspira outros através de sua bravura e disposição para lutar pelo que é certo.",
  },
  {
    id: "sabio",
    nome: "Sábio",
    subtitulo: "O Buscador da Verdade",
    descricao:
      "Você procura conhecimento e compreensão antes de tomar decisões. A verdade e a clareza orientam seus caminhos.",
    forcas: ["Curiosidade", "Análise", "Discernimento"],
    manifestacao:
      "Você estuda, questiona e compartilha aprendizados para ajudar outras pessoas a compreenderem melhor o mundo.",
  },
  {
    id: "criador",
    nome: "Criador",
    subtitulo: "O Visionário Criativo",
    descricao:
      "Você sente a necessidade de transformar suas ideias em algo original e significativo.",
    forcas: ["Imaginação", "Originalidade", "Expressão"],
    manifestacao:
      "Você encontra novas formas de comunicar, produzir e concretizar possibilidades.",
  },
  {
    id: "explorador",
    nome: "Explorador",
    subtitulo: "O Espírito Livre",
    descricao:
      "Você valoriza autonomia, experiências novas e a liberdade de seguir o próprio caminho.",
    forcas: [
      "Independência",
      "Curiosidade",
      "Coragem de descobrir",
    ],
    manifestacao:
      "Você busca o desconhecido e amplia seus horizontes por meio de descobertas e experiências.",
  },
  {
    id: "bobo",
    nome: "Bobo da Corte",
    subtitulo: "O Espírito Alegre",
    descricao:
      "Você encontra significado na alegria, no humor e na leveza das relações humanas.",
    forcas: ["Espontaneidade", "Humor", "Leveza"],
    manifestacao:
      "Você aproxima pessoas e transforma momentos simples em experiências mais divertidas.",
  },
  {
    id: "rebelde",
    nome: "Rebelde",
    subtitulo: "O Questionador",
    descricao:
      "Você desafia padrões e acredita na força da mudança quando as regras não fazem mais sentido.",
    forcas: ["Ousadia", "Autenticidade", "Independência"],
    manifestacao:
      "Você propõe caminhos diferentes e enfrenta estruturas que considera injustas ou limitantes.",
  },
  {
    id: "amante",
    nome: "Amante",
    subtitulo: "O Apaixonado",
    descricao:
      "Você busca conexões profundas e valoriza a beleza, a intimidade e os afetos.",
    forcas: ["Sensibilidade", "Dedicação", "Conexão"],
    manifestacao:
      "Você cuida dos vínculos e encontra sentido em experiências vividas com intensidade emocional.",
  },
  {
    id: "inocente",
    nome: "Inocente",
    subtitulo: "O Otimista",
    descricao:
      "Você acredita na bondade, valoriza a simplicidade e procura manter a esperança diante dos desafios.",
    forcas: ["Otimismo", "Sinceridade", "Confiança"],
    manifestacao:
      "Você traz tranquilidade e uma perspectiva positiva para quem está ao seu redor.",
  },
  {
    id: "mago",
    nome: "Mago",
    subtitulo: "O Transformador",
    descricao:
      "Você se interessa por transformações profundas e por compreender possibilidades além do óbvio.",
    forcas: ["Visão", "Intuição", "Transformação"],
    manifestacao:
      "Você conecta ideias e inspira outras pessoas a enxergarem novas perspectivas.",
  },
  {
    id: "comum",
    nome: "Pessoa Comum",
    subtitulo: "O Companheiro",
    descricao:
      "Você valoriza o pertencimento, a igualdade e a construção de relações autênticas.",
    forcas: ["Empatia", "Simplicidade", "Colaboração"],
    manifestacao:
      "Você aproxima pessoas por meio da identificação e das experiências compartilhadas.",
  },
];

// ========================================
// PÁGINA PRINCIPAL
// ========================================

const letras = ["A", "B", "C", "D", "E", "F"];
const medalhas = ["🥇", "🥈", "🥉"];

export default function TesteDeArquetiposPage() {
  const [etapa, setEtapa] = useState(-1);

  const [respostas, setRespostas] = useState<
    Record<number, number>
  >({});

  const [finalizado, setFinalizado] = useState(false);
  const [emTransicao, setEmTransicao] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  // Pontuação provisória:
  // cada resposta acrescenta um ponto ao
  // arquétipo associado à alternativa.

  const resultados = useMemo(() => {
    const pontos: Record<Id, number> = Object.fromEntries(
      perfis.map((perfil) => [perfil.id, 0])
    ) as Record<Id, number>;

    Object.entries(respostas).forEach(
      ([indice, selecionada]) => {
        const resposta =
          perguntas[Number(indice)]?.alternativas[selecionada];

        if (resposta) {
          pontos[resposta.arquetipo] += 1;
        }
      }
    );

    return [...perfis]
      .map((perfil) => ({
        ...perfil,
        pontos: pontos[perfil.id],
      }))
      .sort((a, b) => b.pontos - a.pontos)
      .slice(0, QUANTIDADE_RESULTADOS);
  }, [respostas]);

  // Ao selecionar uma alternativa, avança
  // automaticamente após um pequeno intervalo.

  function selecionar(indice: number) {
    if (emTransicao) return;

    setRespostas((anteriores) => ({
      ...anteriores,
      [etapa]: indice,
    }));

    setEmTransicao(true);

    timer.current = setTimeout(() => {
      if (etapa === perguntas.length - 1) {
        setFinalizado(true);
      } else {
        setEtapa((atual) => atual + 1);
      }

      setEmTransicao(false);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }, 300);
  }

  function voltar() {
    if (timer.current) clearTimeout(timer.current);

    setEmTransicao(false);
    setEtapa((atual) => Math.max(-1, atual - 1));
  }

  function reiniciar() {
    if (timer.current) clearTimeout(timer.current);

    setEmTransicao(false);
    setRespostas({});
    setEtapa(-1);
    setFinalizado(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const pergunta = perguntas[etapa];

  const progresso =
    ((etapa + 1) / perguntas.length) * 100;

  return (
    <main
      className="flex min-h-screen flex-col bg-white text-[#142C47]"
      style={{
        fontFamily: "Helvetica, Arial, sans-serif",
      }}
    >
      {/* LOGO VIBEMED */}

      <header className="border-b border-[#E8EDF2]">
        <div className="mx-auto flex max-w-5xl items-center justify-center px-6 py-4 sm:justify-start">
          <Image
            src="/logo.webp"
            alt="Agência VibeMed"
            width={200}
            height={90}
            priority
            className="h-auto w-[165px] object-contain sm:w-[190px]"
          />
        </div>
      </header>

      {/* TELA INICIAL */}

      {!finalizado && etapa === -1 && (
        <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 py-20 text-center">
          <h1
            style={FONTE_TITULO}
            className="text-[clamp(2.9rem,6vw,4rem)] leading-[1.08] tracking-[-0.04em]"
          >
            Descubra seus
            <span className="block">Arquétipos</span>
          </h1>

          <p className="mt-6 max-w-[590px] text-base leading-8 text-[#61758A] sm:text-xl">
            Responda 12 perguntas e descubra quais são
            os 3 arquétipos que mais representam
            sua personalidade.
          </p>

          <button
            type="button"
            onClick={() => setEtapa(0)}
            className="mt-10 min-h-14 min-w-[240px] rounded-full px-9 text-base font-semibold text-white shadow-md transition hover:opacity-90"
            style={{
              backgroundColor: COR,
            }}
          >
            Começar Quiz
          </button>
        </section>
      )}

      {/* QUESTIONÁRIO */}

      {!finalizado && etapa >= 0 && pergunta && (
        <section className="mx-auto w-full max-w-[780px] flex-1 px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
          <h1
            style={FONTE_TITULO}
            className="mx-auto max-w-[720px] text-center text-[clamp(1.55rem,3.3vw,2.1rem)] leading-[1.22] tracking-[-0.02em]"
          >
            {pergunta.titulo}
          </h1>

          {/* PROGRESSO */}

          <div
            className="mt-8 h-2 overflow-hidden rounded-full bg-[#E8EDF2]"
            role="progressbar"
            aria-label="Progresso"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progresso)}
          >
            <div
              className="h-full rounded-full bg-[#5F86A7] transition-all duration-300"
              style={{
                width: `${progresso}%`,
              }}
            />
          </div>

          {/* ALTERNATIVAS A - F */}

          <div className="mt-8 space-y-4">
            {pergunta.alternativas.map(
              (alternativa, indice) => {
                const selecionada =
                  respostas[etapa] === indice;

                return (
                  <button
                    key={letras[indice]}
                    type="button"
                    disabled={emTransicao}
                    onClick={() => selecionar(indice)}
                    aria-pressed={selecionada}
                    className={`flex min-h-[74px] w-full items-center gap-4 rounded-xl border px-5 py-4 text-left text-sm leading-6 transition-colors sm:text-base ${
                      selecionada
                        ? "border-[#5F86A7] bg-[#EFF5F9]"
                        : "border-[#DDE7F0] bg-white hover:border-[#8EACC5] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span
                      style={FONTE_TITULO}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        selecionada
                          ? "bg-[#C3D9E9]"
                          : "bg-[#EDF3F8]"
                      }`}
                    >
                      {letras[indice]}
                    </span>

                    <span>{alternativa.texto}</span>
                  </button>
                );
              }
            )}
          </div>

          {/* VOLTAR */}

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={voltar}
              className="inline-flex items-center gap-2 text-sm text-[#71869A] hover:text-[#142C47]"
            >
              <ArrowLeft size={17} />
              Voltar
            </button>

            <span className="text-xs text-[#91A2B1]">
              {etapa + 1} de {perguntas.length}
            </span>
          </div>
        </section>
      )}

      {/* RESULTADOS FINAIS */}

      {finalizado && (
        <section className="mx-auto w-full max-w-[800px] flex-1 px-5 pb-16 pt-12 sm:px-8">
          <h1
            style={FONTE_TITULO}
            className="mb-8 text-center text-3xl sm:text-4xl"
          >
            Seus Arquétipos
          </h1>

          <div className="space-y-5">
            {resultados.map((perfil, indice) => (
              <article
                key={perfil.id}
                className="rounded-2xl border border-[#DDE7F0] bg-white p-6 shadow-[0_5px_18px_rgba(20,44,71,0.07)] sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <span
                    className="text-3xl"
                    aria-hidden="true"
                  >
                    {medalhas[indice]}
                  </span>

                  <div>
                    <p className="text-sm text-[#7E91A4]">
                      {indice + 1}º Arquétipo
                    </p>

                    <h2
                      style={FONTE_TITULO}
                      className="text-2xl text-[#142C47] sm:text-3xl"
                    >
                      {perfil.nome}
                    </h2>

                    <p className="text-sm font-medium text-[#5F86A7]">
                      {perfil.subtitulo}
                    </p>
                  </div>
                </div>

                {/* DESCRIÇÃO */}

                <p className="mt-6 text-sm leading-7 text-[#435B71] sm:text-base">
                  {perfil.descricao}
                </p>

                {/* PONTOS FORTES */}

                <h3 className="mt-5 text-sm font-semibold">
                  Pontos Fortes:
                </h3>

                <div className="mt-2 flex flex-wrap gap-2">
                  {perfil.forcas.map((forca) => (
                    <span
                      key={forca}
                      className="rounded-full border border-[#D7E3ED] bg-[#F8FAFC] px-3 py-1 text-xs text-[#435B71]"
                    >
                      {forca}
                    </span>
                  ))}
                </div>

                {/* COMO SE MANIFESTA */}

                <h3 className="mt-5 text-sm font-semibold">
                  Como se manifesta:
                </h3>

                <p className="mt-2 text-sm leading-7 text-[#435B71]">
                  {perfil.manifestacao}
                </p>
              </article>
            ))}
          </div>

          {/* REFAZER TESTE */}

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={reiniciar}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#142C47] px-8 text-sm font-semibold text-white hover:bg-[#274A69]"
            >
              <RotateCcw size={16} />
              Refazer Quiz
            </button>
          </div>

          <p className="mx-auto mt-7 max-w-[650px] text-center text-xs leading-5 text-[#8CA0B0]">
            A distribuição dos arquétipos usa uma pontuação
            provisória por alternativa. A chave original
            de cálculo ainda precisa ser validada.
          </p>
        </section>
      )}

      {/* RODAPÉ */}

      <footer className="mt-auto border-t border-[#EDF1F5] px-5 py-5 text-center text-xs text-[#92A1AF]">
        © {new Date().getFullYear()} Agência VibeMed
      </footer>
    </main>
  );
}
