(() => {
  const plugins = window.Capacitor?.Plugins
  if (!plugins) return
  const style = document.createElement('style')
  style.textContent = 'input,textarea,select{font-size:max(16px,1rem)!important} html{overscroll-behavior-x:none} .h-screen{height:100dvh}.min-h-screen{min-height:100dvh}'
  document.head.append(style)
  let sharing = false
  // Support programmatic anchor.click() even for detached download links.
  const original = HTMLAnchorElement.prototype.click
  const downloadable = a => a.hasAttribute('download') && ['blob:','data:'].includes(a.protocol)
  async function share(a) {
    if (sharing) return
    sharing = true
    try {
      const response = await fetch(a.href)
      if (!response.ok) throw Error()
      const blob = await response.blob()
      const name = (a.download || 'Export').replace(/[^a-zA-Z0-9._ -]/g,'_')
      const path = 'exports/'+crypto.randomUUID()+'/'+name
      const directory = 'CACHE'
      for(let start=0; start<blob.size; start+=524288) {
        const data = await new Promise((resolve,reject)=>{
          const reader = new FileReader()
          reader.onload = ()=>resolve(reader.result.split(',')[1])
          reader.onerror = reject
          reader.readAsDataURL(blob.slice(start,start+524288))
        })
        const options = {directory,path,data,recursive:true}
        if(start===0) await plugins.Filesystem.writeFile(options)
        else await plugins.Filesystem.appendFile(options)
      }
      if(!blob.size) throw Error()
      const {uri} = await plugins.Filesystem.getUri({directory,path})
      await plugins.Share.share({files:[uri],title:name})
    } catch(error) {
      if(!/cancel/i.test(String(error))) alert('Unable to share this export. Check available storage and retry.')
    } finally {
      sharing = false
    }
  }
  HTMLAnchorElement.prototype.click = function() {
    if(downloadable(this)) void share(this)
    else original.call(this)
  }
  document.addEventListener('click', event=>{
    const link = event.target.closest?.('a')
    if(link && !event.defaultPrevented && downloadable(link)) {
      event.preventDefault()
      void share(link)
    }
  })
})()
