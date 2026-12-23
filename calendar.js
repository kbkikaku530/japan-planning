(() => {
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
  let year = today.getFullYear(), month = today.getMonth(), events = [], selected = null, failed = false;
  const days = document.getElementById('calendar-days'), details = document.getElementById('calendar-details');
  const key = d => `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const forDate = date => events.filter(e => e.start <= date && (e.end || e.start) >= date);
  function detail(date) {
    selected = date; details.replaceChildren();
    const title = document.createElement('h3'); title.textContent = date ? `${Number(date.slice(0,4))}年${Number(date.slice(5,7))}月${Number(date.slice(8))}日の出店予定` : 'この月の出店予定'; details.append(title);
    const list = date ? forDate(date) : events.filter(e => e.start <= key(new Date(year, month+1,0).getDate()) && (e.end || e.start) >= key(1));
    if (!list.length) { const p = document.createElement('p'); p.textContent = failed ? '出店予定を読み込めませんでした。お電話でお問い合わせください。' : date ? 'この日の出店予定は、現在掲載されていません。' : 'この月の出店予定は、現在掲載されていません。決まり次第お知らせします。'; details.append(p); }
    list.forEach(e => {
      const article = document.createElement('article'); article.className = 'calendar-event';
      const heading = document.createElement('h3'); heading.textContent = e.title; article.append(heading);
      [['開催日',e.start + (e.end && e.end !== e.start ? ' 〜 ' + e.end : '')],['会場',e.venue],['住所',e.address],['時間',e.time],['出店内容',e.menu],['お知らせ',e.note]].forEach(([label,value]) => { if(value){ const p = document.createElement('p'); p.textContent = `${label}：${value}`; article.append(p); }});
      if(e.address || e.venue){ const a = document.createElement('a'); a.textContent = '会場の地図を見る'; a.className = 'calendar-map'; a.href = 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([e.address, e.venue].filter(Boolean).join(' ')); a.target = '_blank'; a.rel = 'noopener noreferrer'; article.append(a); }
      details.append(article);
    });
    days.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.date === selected)));
  }
  function render() {
    document.getElementById('calendar-month').textContent = `${year}年${month+1}月`;
    days.replaceChildren();
    for(let i=0;i<new Date(year,month,1).getDay();i++){ const blank=document.createElement('span'); blank.className='calendar-blank'; days.append(blank); }
    for(let d=1;d<=new Date(year,month+1,0).getDate();d++){
      const date=key(d), list=forDate(date), b=document.createElement('button'); b.type='button'; b.dataset.date=date; b.className='calendar-day';
      const n=document.createElement('span'); n.textContent=d; b.append(n);
      if(year===today.getFullYear() && month===today.getMonth() && d===today.getDate()){b.classList.add('is-today');b.setAttribute('aria-current','date');}
      if(list.length){b.classList.add('has-event'); const label=document.createElement('span');label.className='calendar-venue';label.textContent=list.map(e=>e.title).join('・');b.append(label);}
      b.setAttribute('aria-label',`${month+1}月${d}日、${list.length ? list.map(e=>e.venue || e.title).join('、') : '掲載予定なし'}`);b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>detail(date));days.append(b);
    }
    detail(null);
  }
  function change(delta){const next=new Date(year,month+delta,1);year=next.getFullYear();month=next.getMonth();render();}
  document.getElementById('previous-month').addEventListener('click',()=>change(-1));
  document.getElementById('next-month').addEventListener('click',()=>change(1));
  document.getElementById('current-month').addEventListener('click',()=>{year=today.getFullYear();month=today.getMonth();render();});
  render();fetch('events.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{if(!Array.isArray(data))throw Error();events=data;render();}).catch(()=>{failed=true;render();});
})();
