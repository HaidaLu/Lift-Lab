function showDemo(name) {
  const id = videoIds[name]
  if (!id) return
  const box = document.getElementById('videoDialog')
  const frame = document.createElement('iframe')
  frame.title = name
  frame.allowFullscreen = true
  frame.allow = 'encrypted-media; picture-in-picture'
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1'
  box.querySelector('h2').textContent = name
  box.querySelector('a').href = 'https://www.youtube.com/watch?v=' + id
  box.querySelector('.player').replaceChildren(frame)
  box.onclose = () => box.querySelector('.player').replaceChildren()
  box.querySelector('.primary').onclick = () => {
    box.close()
    type.value = name
    dlg.showModal()
  }
  box.showModal()
}
