const Paginas = {
  props: {
    title: { type: String, default: '' },
    stepCurrent: { type: Number, default: 1 },
    stepTotal: { type: Number, default: 1 },
    hasNext: { type: Boolean, default: false },
    hasPrev: { type: Boolean, default: false },
    exercicio: { type: Object, default: null },
    resposta: { type: String, default: '' },
    feedback: { type: Object, default: null },
  },
  emits: ['home', 'next', 'prev', 'finish', 'update:resposta', 'verificar'],
  computed: {
    podeAvancar() {
      if (!this.exercicio) return true;
      return Boolean(this.feedback && this.feedback.ok);
    },
  },
  template: `
    <main class="treinamento-page">
      <Transition name="virar-pagina" mode="out-in">
        <article :key="stepCurrent" class="pagina-card">
          <svg class="modal__paper" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M8 6 L132 6 L138 15 L145 6 L372 6 L392 18
                 L392 182 L384 187 L392 193 L392 272
                 L258 272 L252 263 L246 272 L8 272
                 L8 110 L17 104 L8 98 Z"
              fill="#fffdf8"
            />
          </svg>

          <div class="modal__inner">
            <div class="modal__header">
              <span class="modal__step">Página {{ stepCurrent }} de {{ stepTotal }}</span>
              <button type="button" class="modal__home" @click="$emit('home')">
                Início
              </button>
            </div>

            <h1 class="modal__title">{{ title }}</h1>

            <div class="modal__body">
              <slot />

              <section v-if="exercicio" class="exercicio-box" aria-label="Exercício prático">
                <h2 class="exercicio-box__titulo">Prática da Ficha</h2>
                <p class="exercicio-box__enunciado" v-html="exercicio.enunciado"></p>

                <textarea
                  class="exercicio-box__textarea"
                  rows="8"
                  :value="resposta"
                  :placeholder="exercicio.placeholder"
                  @input="$emit('update:resposta', $event.target.value)"
                ></textarea>

                <button
                  type="button"
                  class="btn-verificar"
                  @click="$emit('verificar')"
                >
                  Verificar Ficha
                </button>

                <p
                  v-if="feedback"
                  class="exercicio-feedback"
                  :class="feedback.ok ? 'exercicio-feedback--ok' : 'exercicio-feedback--erro'"
                >
                  {{ feedback.mensagem }}
                </p>
              </section>
            </div>

            <div class="modal__actions">
              <button
                v-if="hasPrev"
                type="button"
                class="btn-modal btn-modal--secondary"
                @click="$emit('prev')"
              >
                Voltar
              </button>

              <button
                type="button"
                class="btn-modal"
                :disabled="!podeAvancar"
                @click="hasNext ? $emit('next') : $emit('finish')"
              >
                {{ hasNext ? 'Prosseguir' : 'Ir para a Prova' }}
              </button>
            </div>
          </div>
        </article>
      </Transition>
    </main>
  `,
};
