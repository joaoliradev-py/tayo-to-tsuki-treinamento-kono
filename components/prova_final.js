const ProvaFinal = {
  props: {
    questoes: { type: Array, required: true },
  },
  emits: ['home'],
  data() {
    return {
      respostas: {},
      finalizada: false,
    };
  },
  computed: {
    total() {
      return this.questoes.length;
    },
    respondidas() {
      return Object.keys(this.respostas).length;
    },
    todasRespondidas() {
      return this.respondidas === this.total;
    },
    acertos() {
      return this.questoes.reduce((acc, q, idx) => {
        return acc + (this.respostas[idx] === q.correta ? 1 : 0);
      }, 0);
    },
    erros() {
      return this.total - this.acertos;
    },
    porcentagem() {
      if (!this.total) return 0;
      return Math.round((this.acertos / this.total) * 100);
    },
    ringCircumference() {
      return 2 * Math.PI * 52;
    },
    ringOffset() {
      return this.ringCircumference * (1 - this.porcentagem / 100);
    },
    mensagemResultado() {
      if (this.porcentagem >= 80) {
        return 'Excelente! Você dominou os ensinamentos de Hanagakure e está pronto para se tornar Gennin.';
      }
      if (this.porcentagem >= 60) {
        return 'Bom trabalho! Você foi bem, mas vale revisar alguns detalhes antes das missões.';
      }
      return 'Quase lá! Vale dar uma relida nas páginas do treinamento e tentar novamente.';
    },
  },
  methods: {
    selecionar(indiceQuestao, indiceOpcao) {
      if (this.finalizada) return;
      this.respostas[indiceQuestao] = indiceOpcao;
    },
    finalizarProva() {
      if (!this.todasRespondidas) return;
      this.finalizada = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    refazerProva() {
      this.respostas = {};
      this.finalizada = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  },
  template: `
    <main class="treinamento-page">
      <article class="prova-card">
        <div class="modal__inner">
          <div class="modal__header">
            <span class="modal__step">
              {{ finalizada ? 'Resultado Final' : 'Prova Final • ' + respondidas + ' de ' + total }}
            </span>
            <button type="button" class="modal__home" @click="$emit('home')">
              Início
            </button>
          </div>

          <h1 class="modal__title">
            {{ finalizada ? 'Desempenho no Treinamento' : 'Avaliação de Hanagakure' }}
          </h1>

          <!-- Tela de Resultado com Anel Verde -->
          <div v-if="finalizada" class="prova-resultado">
            <div class="ring-wrapper" role="img" :aria-label="'Resultado: ' + porcentagem + '% de acertos'">
              <svg class="ring-svg" viewBox="0 0 120 120">
                <circle
                  class="ring-track"
                  cx="60"
                  cy="60"
                  r="52"
                />
                <circle
                  class="ring-progress"
                  cx="60"
                  cy="60"
                  r="52"
                  :stroke-dasharray="ringCircumference"
                  :stroke-dashoffset="ringOffset"
                />
              </svg>
              <div class="ring-center">
                <span class="ring-percent">{{ porcentagem }}%</span>
                <span class="ring-label">Aproveitamento</span>
              </div>
            </div>

            <div class="prova-stats">
              <div class="stat-pill stat-pill--acertos">
                <span class="stat-pill__num">{{ acertos }}</span>
                <span class="stat-pill__txt">{{ acertos === 1 ? 'Acerto' : 'Acertos' }}</span>
              </div>
              <div class="stat-pill stat-pill--erros">
                <span class="stat-pill__num">{{ erros }}</span>
                <span class="stat-pill__txt">{{ erros === 1 ? 'Erro' : 'Erros' }}</span>
              </div>
            </div>

            <p class="prova-mensagem">{{ mensagemResultado }}</p>

            <div class="modal__actions">
              <button type="button" class="btn-modal btn-modal--secondary" @click="refazerProva">
                Refazer Prova
              </button>
              <button type="button" class="btn-modal" @click="$emit('home')">
                Voltar ao Início
              </button>
            </div>
          </div>

          <!-- Lista das 15 Questões -->
          <div v-else class="prova-lista-wrapper">
            <p class="prova-intro">
              Responda às {{ total }} questões sobre o treinamento para concluir sua avaliação.
            </p>

            <div class="prova-questoes">
              <fieldset
                v-for="(q, qIndex) in questoes"
                :key="qIndex"
                class="questao-card"
              >
                <legend class="questao-card__pergunta">
                  <span class="questao-card__num">{{ qIndex + 1 }}.</span>
                  {{ q.pergunta }}
                </legend>

                <div class="questao-card__opcoes">
                  <button
                    v-for="(opcao, oIndex) in q.opcoes"
                    :key="oIndex"
                    type="button"
                    class="opcao-btn"
                    :class="{ 'opcao-btn--selecionada': respostas[qIndex] === oIndex }"
                    @click="selecionar(qIndex, oIndex)"
                  >
                    <span class="opcao-btn__letra">{{ ['A', 'B', 'C', 'D'][oIndex] }}</span>
                    <span class="opcao-btn__texto">{{ opcao }}</span>
                  </button>
                </div>
              </fieldset>
            </div>

            <div class="modal__actions">
              <button
                type="button"
                class="btn-modal"
                :disabled="!todasRespondidas"
                @click="finalizarProva"
              >
                {{ todasRespondidas ? 'Finalizar Prova' : 'Responda todas (' + respondidas + '/' + total + ')' }}
              </button>
            </div>
          </div>
        </div>
      </article>
    </main>
  `,
};
