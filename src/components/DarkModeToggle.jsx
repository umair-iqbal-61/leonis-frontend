import { useDarkMode } from '../hooks/useDarkMode'
import { useLanguage } from '../hooks/useLanguage'
import { recordText } from '../lib/recordLanguage'
import WorkspaceIcon from './WorkspaceIcon'

export default function DarkModeToggle() {
  const { dark, toggle } = useDarkMode()
  const { language } = useLanguage()

  return <button type="button" onClick={toggle} className="v2-action w-11 px-0"
    aria-label={recordText(language, dark ? 'lightTheme' : 'darkTheme')} aria-pressed={dark}>
    <WorkspaceIcon name={dark ? 'sun' : 'moon'} className="size-5" />
  </button>
}
