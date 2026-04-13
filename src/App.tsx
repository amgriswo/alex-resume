import { useEffect } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Stats from './components/Stats'
import Timeline from './components/Timeline'
import GitHubFeed from './components/GitHubFeed'
import ChatBot from './components/ChatBot'
import Contact from './components/Contact'
import Honeypot from './components/Honeypot'
import FloatingChat from './components/FloatingChat'

function App() {
  // Intersection Observer for scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen">
      <Nav />
      <main>
        <Hero />
        <Stats />
        <Timeline />
        <ChatBot />
        <GitHubFeed />
        <Contact />
      </main>
      <Honeypot />
      <FloatingChat />
      <footer className="border-t border-[var(--border)] py-8 text-center">
        <p className="font-mono text-xs text-[var(--text-muted)]">
          © {new Date().getFullYear()} Alex Griswold · Built with React + Cloudflare
          <span className="mx-3 text-[var(--border)]">|</span>
          <span className="text-[var(--cyan)]">CISSP #451392</span>
        </p>
      </footer>
    </div>
  )
}

export default App
