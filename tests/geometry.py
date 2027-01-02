"""Synthetic screen-space checks shared by dense and edge scenes."""
def names(p):
    p.wait_for_timeout(160)
    result=p.evaluate("""()=>{
      const right=document.querySelector('aside').hidden?innerWidth:document.querySelector('aside').getBoundingClientRect().left
      const rect=n=>n.getBoundingClientRect()
      const controls=Array.from(document.querySelectorAll('.tools,.searchbar,.tokens,.caption,#navigation,#compact,aside'),rect).filter(r=>r.width&&r.height)
      const expected=[...document.querySelectorAll('.hub')].filter(n=>{
        const b=rect(n.querySelector('.boundary')),x=b.x+b.width/2,y=b.y+b.height/2
        return right>0&&Math.hypot(Math.max(-x,0,x-right),Math.max(-y,0,y-innerHeight))<=b.width/2
      }).map(n=>n.__data__.name).sort()
      const labels=[...document.querySelectorAll('.labels.parents span')]
      const actual=labels.map(n=>n.textContent).sort()
      const bad=labels.filter(n=>{
       const b=rect(n)
       return b.left<0||b.right>right||b.top<0||b.bottom>innerHeight||n.scrollWidth>n.clientWidth+1||controls.some(r=>b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top)
      })
      return [expected.length,actual.length,JSON.stringify(expected)===JSON.stringify(actual),bad.length]
    }""")
    assert result[2] and result[3]==0,result
    return result[0]
