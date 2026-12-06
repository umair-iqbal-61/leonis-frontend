const paths = {
  pets: 'M12 12c-2.8 0-6 3.1-6 5.7 0 1.5 1.1 2.3 2.5 2.3s2.1-1 3.5-1 2.1 1 3.5 1 2.5-.8 2.5-2.3c0-2.6-3.2-5.7-6-5.7ZM5.5 12c-1 .2-2-.8-2.3-2.1s.3-2.5 1.3-2.7 2 .7 2.3 2.1-.3 2.5-1.3 2.7ZM10 9c-1 .1-1.8-1-1.9-2.4S8.7 4 9.7 4s1.8 1 1.9 2.4S11 9 10 9Zm4 0c-1-.1-1.7-1.2-1.6-2.6S13.3 3.9 14.3 4s1.7 1.2 1.6 2.6S15 9.1 14 9Zm4.5 3c-1-.2-1.6-1.4-1.3-2.7s1.3-2.3 2.3-2.1 1.6 1.4 1.3 2.7-1.3 2.3-2.3 2.1Z',
  reminders: 'M8 3v4m8-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2 10h2m4 0h2',
  marketplace: 'M4 10l2-6h12l2 6M4 10a2.5 2.5 0 0 0 4 2 2.5 2.5 0 0 0 4 0 2.5 2.5 0 0 0 4 0 2.5 2.5 0 0 0 4-2H4Zm1 3v7h14v-7m-10 7v-5h6v5',
  store: 'M5 8h14l1 13H4L5 8Zm4 2V6a3 3 0 0 1 6 0v4',
  settings: 'M10 3h4l.5 2.5 2 .9 2.2-1.3 2.2 3.8-1.9 1.7v2.7l1.9 1.7-2.2 3.8-2.2-1.3-2 .9L14 21h-4l-.5-2.6-2-.9-2.2 1.3-2.2-3.8L5 13.3v-2.7L3.1 8.9l2.2-3.8 2.2 1.3 2-.9L10 3Zm5 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  barn: 'M3 10l3-5 6-2 6 2 3 5v10H3V10Zm5 10v-7h8v7m-8-7 8 7m0-7-8 7',
  logout: 'M11 5H5v14h6m4-11 4 4-4 4m4-4H9',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  chart: 'M4 4v16h16M7 15l4-4 3 2 5-5',
  camera: 'M8 6l1-2h6l1 2h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm7.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
  records: 'M14 3H6v18h12V7l-4-4Zm0 0v5h4M9 12h6m-6 4h6',
}

export default function WorkspaceIcon({ name, className = 'size-5 shrink-0' }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
