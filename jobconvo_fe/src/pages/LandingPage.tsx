const salaryRanges = [
  "Ate 1.000",
  "De 1.000 a 2.000",
  "De 2.000 a 3.000",
  "Acima de 3.000",
]

const educationLevels = [
  "Ensino fundamental",
  "Ensino medio",
  "Tecnologo",
  "Ensino superior",
  "Pos / MBA / Mestrado",
  "Doutorado",
]

export default function LandingPage() {
  return (
    <main className="w-full">
      <section className="mx-auto w-full max-w-4xl px-4 py-10 text-left">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase text-chart-5">
            Teste de Codigo Python/Django
          </p>
          <h1 className="text-3xl font-bold text-foreground">
            Desafio FullStack JobConvo
          </h1>
          <p className="text-muted-foreground">
            O objetivo do projeto e criar um sistema usando Python 3.6+ e
            Django 4+, com cadastro obrigatorio por email e senha. O email deve
            ser usado como username.
          </p>
        </div>

        <div className="mt-8 space-y-7 text-muted-foreground">
          <section>
            <h2 className="text-xl font-semibold text-foreground">
              Usuarios do sistema
            </h2>
            <p className="mt-2">
              O sistema considera dois tipos de usuario: empresa e candidato. A
              empresa pode criar uma ou varias vagas. O candidato pode se
              candidatar a uma ou mais vagas.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">
              Dados da vaga
            </h2>
            <p className="mt-2">
              Cada vaga criada pela empresa deve conter nome da vaga, faixa
              salarial, requisitos e escolaridade minima.
            </p>
            <p className="mt-3">
              As faixas salariais disponiveis sao: {salaryRanges.join(", ")}.
            </p>
            <p className="mt-3">
              As opcoes de escolaridade minima sao:{" "}
              {educationLevels.join(", ")}.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">
              Dados do candidato
            </h2>
            <p className="mt-2">
              O candidato deve informar pretensao salarial, experiencia e ultima
              escolaridade para realizar suas candidaturas.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">
              Telas e relatorios
            </h2>
            <p className="mt-2">
              A tela de vagas deve exibir o numero de candidatos em cada vaga e
              permitir acessar todos os dados dos candidatos inscritos. A empresa
              tambem deve conseguir editar ou deletar suas vagas.
            </p>
            <p className="mt-3">
              A tela de relatorios deve usar Chart.js ou biblioteca semelhante
              para exibir graficos de vagas criadas por mes e candidatos
              recebidos por mes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">Bonus</h2>
            <p className="mt-2">
              Como funcionalidade extra, o sistema pode pontuar quais candidatos
              estao dentro do perfil da vaga. O candidato inicia com 0 pontos,
              ganha 1 ponto se estiver dentro da faixa salarial e mais 1 ponto
              se tiver escolaridade dentro ou acima da exigida.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground">
              Criterios considerados
            </h2>
            <p className="mt-2">
              Sera considerado se o sistema funciona sem bugs, se todos os
              requisitos obrigatorios foram atendidos, a organizacao do codigo e
              a presenca de TDD ou BDD como diferencial.
            </p>
          </section>
        </div>
      </section>
    </main>
  )
}
