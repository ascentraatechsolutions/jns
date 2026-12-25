import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { site } from '../config/site'

function tag<K extends 'meta' | 'link'>(kind: K, attr: string, key: string) {
  let el = document.head.querySelector<HTMLElementTagNameMap[K]>(`${kind}[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement(kind)
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  return el
}

export function useSeo(title: string, description: string, noindex = false) {
  const { pathname } = useLocation()
  useEffect(() => {
    const full = pathname === '/' ? title : `${title} | ${site.name}`
    const url = site.url + pathname
    document.title = full
    tag('meta', 'name', 'description').content = description
    tag('meta', 'name', 'robots').content = noindex ? 'noindex' : 'index,follow'
    tag('link', 'rel', 'canonical').href = url
    tag('meta', 'property', 'og:title').content = full
    tag('meta', 'property', 'og:description').content = description
    tag('meta', 'property', 'og:url').content = url
    tag('meta', 'property', 'og:image').content = `${site.url}/brand/og-image.png`
  }, [title, description, noindex, pathname])
}
