import { backButton } from '../components/ui.js'
import { currentRecoveryYear, enterParents, hasParentsCode, setParentsCode, validParentsCode } from '../lib/gate.js'
import { rand } from '../lib/utils.js'
import { icon } from '../components/icon.js'

const screens = {
  setup: { title: 'Créez un code', instruction: 'Choisissez quatre chiffres pour ouvrir les réglages parents sur cet appareil.', submit: 'Enregistrer le code' },
  login: { title: 'Saisissez votre code', instruction: 'Entrez les quatre chiffres de votre code parents.', submit: 'Ouvrir l’espace parents' },
  year: { title: 'Code oublié', instruction: 'En quelle année sommes-nous ?', submit: 'Continuer' },
  reset: { title: 'Choisissez un nouveau code', instruction: 'Entrez quatre chiffres, puis confirmez votre nouveau code.', submit: 'Enregistrer le nouveau code' },
}

function field(name, label, type, autocomplete = 'off', digits = 4) {
  return `<label class="grid gap-1">
    <span class="font-semibold">${label}</span>
    <input class="input input-lg w-full rounded-2xl tracking-widest" name="${name}" type="${type}"
      inputmode="numeric" pattern="[0-9]{${digits}}" autocomplete="${autocomplete}" aria-describedby="parents-access-error" required>
  </label>`
}

export function renderParentsAccess(app, onOpen) {
  let recoveryYear
  let configured
  // Le premier code se crée après un calcul écrit : sinon, l'enfant qui touche la roue pourrait le choisir.
  const [a, b] = [rand(6, 9), rand(6, 9)]
  try {
    configured = hasParentsCode()
  } catch {
    app.innerHTML = `<main class="screen"><div>${backButton('#/', 'Accueil')}</div>
      <p class="alert alert-error" role="alert">Impossible d’accéder au code. Vérifiez que le navigateur autorise l’enregistrement des données sur cet appareil.</p>
    </main>`
    return
  }

  function paint(mode) {
    const { title, instruction, submit } = screens[mode]
    const needsConfirmation = mode === 'setup' || mode === 'reset'
    app.innerHTML = `
      <main class="screen">
        <header class="topbar">
          ${backButton('#/', 'Accueil')}
          <h1 class="world-heading">Espace parents</h1>
          <span aria-hidden="true"></span>
        </header>
        <section class="w-full max-w-md mx-auto my-auto bg-white rounded-[2rem] shadow-pop p-5 sm:p-7" aria-labelledby="parents-access-title">
          <div class="grid gap-2 mb-4">
            <span class="text-2xl text-primary" aria-hidden="true">${icon('gear')}</span>
            <h2 class="text-2xl font-bold" id="parents-access-title">${title}</h2>
            <p>${instruction}</p>
          </div>
          <form class="grid gap-3" data-parents-access="${mode}" novalidate>
            ${mode === 'year' ? field('year', 'Année en cours', 'text') : field('code', needsConfirmation ? 'Nouveau code' : 'Code à quatre chiffres', 'password', needsConfirmation ? 'new-password' : 'off')}
            ${needsConfirmation ? field('confirmation', 'Confirmez le code', 'password', 'new-password') : ''}
            ${mode === 'setup' ? field('sum', `Pour les grands : combien font ${a} × ${b} ?`, 'text', 'off', 2) : ''}
            <p class="text-error font-semibold empty:hidden" id="parents-access-error" role="alert"></p>
            <button type="submit" class="btn btn-primary btn-lg rounded-full">${submit}</button>
            ${mode === 'login' ? '<button type="button" class="btn btn-ghost rounded-full" data-forgot>Code oublié ?</button>' : ''}
            ${mode === 'year' || mode === 'reset' ? '<button type="button" class="btn btn-ghost rounded-full" data-login>Revenir à la saisie du code</button>' : ''}
          </form>
        </section>
      </main>`

    const form = app.querySelector('[data-parents-access]')
    const alert = app.querySelector('#parents-access-error')
    const fail = (message, name) => {
      alert.textContent = message
      if (!name) return
      const input = form.elements.namedItem(name)
      input.setAttribute('aria-invalid', 'true')
      input.focus()
      input.select()
    }
    const switchTo = (screen) => {
      paint(screen)
      const title = app.querySelector('#parents-access-title')
      title.tabIndex = -1
      title.focus()
    }
    form.querySelector('[data-forgot]')?.addEventListener('click', () => switchTo('year'))
    form.querySelector('[data-login]')?.addEventListener('click', () => {
      recoveryYear = undefined
      switchTo('login')
    })
    form.addEventListener('input', () => {
      alert.textContent = ''
      for (const input of form.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid')
    })
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      const fields = new FormData(form)
      if (mode === 'year') {
        const year = fields.get('year').trim()
        if (!currentRecoveryYear(year)) return fail('Entrez l’année en cours avec quatre chiffres.', 'year')
        recoveryYear = year
        switchTo('reset')
        return
      }
      const code = fields.get('code')
      if (!validParentsCode(code)) return fail('Le code doit contenir exactement quatre chiffres.', 'code')
      if (needsConfirmation && code !== fields.get('confirmation')) return fail('Les deux codes doivent être identiques.', 'confirmation')
      if (mode === 'setup' && Number(fields.get('sum')) !== a * b) return fail('Ce n’est pas le bon résultat.', 'sum')
      try {
        if (mode === 'login') {
          if (!enterParents(code)) return fail('Ce code n’est pas correct. Réessayez ou choisissez « Code oublié ? ».', 'code')
        } else if (!setParentsCode(code, recoveryYear)) {
          switchTo('login')
          return
        }
      } catch {
        fail('Impossible d’accéder au code. Vérifiez que le stockage du navigateur est disponible.')
        return
      }
      onOpen()
    })
  }

  paint(configured ? 'login' : 'setup')
}
