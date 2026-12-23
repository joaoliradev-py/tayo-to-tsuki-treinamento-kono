const JanelaTreinamento = {
  props: {
    open: { type: Boolean, default: false },
    title: { type: String, default: '' },
    confirmLabel: { type: String, default: 'Estou pronto!' },
  },
  emits: ['close', 'confirm'],
  template: `
    <Transition name="popup-fade">
      <div v-if="open" class="modal-backdrop" @click.self="$emit('close')">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <svg class="modal__paper" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M12 10 L132 10 L138 19 L145 10 L368 10 L388 22
               L388 182 L380 187 L388 193 L388 268
               L258 268 L252 259 L246 268 L12 268
               L12 110 L21 104 L12 98 Z"
            fill="#fffdf8"
            stroke="#1a1114"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
        </svg>

        <div class="modal__inner">
          <button type="button" class="modal__close" aria-label="Fechar" @click="$emit('close')">
            &times;
          </button>
          <h2 id="modal-title" class="modal__title">{{ title }}</h2>
          <div class="modal__body">
            <slot />
          </div>
          <button type="button" class="btn-modal" data-sound="yoo" @click="$emit('confirm')">
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </Transition>
  `,
};
