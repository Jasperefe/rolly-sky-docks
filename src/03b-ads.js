
/* ================= ADS =================
window.ADS says how: 'gd' = GameDistribution's SDK, 'demo' = a stand-in card to try the placements, anything else = no ads.
Breaks come on the first Play and after every level (won or lost), when the player taps on; never during play or in the pause menu. A reward is given only after the SDK reports the video was watched. */
const Ads={mode:window.ADS||'none',up:false,open:false,won:false,pre:false,dumb:false,
 live(){return this.mode==='demo'||this.mode==='gd'&&!window.GD_FAIL;},
 hush(on){try{if(ac)on?ac.suspend():document.hidden||ac.resume();}catch(e){}},
 event(n){if(n==='SDK_READY')this.preload();
  if(n==='SDK_GAME_PAUSE'){this.open=true;this.hush(true);if(!this.up)pause(true);}
  if(n==='SDK_GAME_START'){this.open=false;if(!this.up)this.hush(false);}
  if(n==='SDK_REWARDED_WATCH_COMPLETE')this.won=true;},
 preload(){try{const p=window.gdsdk&&gdsdk.preloadAd&&gdsdk.preloadAd('rewarded');if(p&&p.catch)p.catch(()=>{});}catch(e){}},
 gd(kind){return new Promise(done=>{const g=window.gdsdk;if(!g||typeof g.showAd!=='function')return done(false);
  const t0=performance.now();let over=false,settled=0,result=false;this.open=false;
  const end=()=>{if(over)return;over=true;clearInterval(iv);this.open=false;done(result);};
  /* finish when the SDK says so, but never leave the player stuck if it stays silent */
  const iv=setInterval(()=>{const now=performance.now();if(settled){if(!this.open&&now-settled>(kind==='rewarded'&&!this.won?700:60)||now-settled>120e3)end();}else if(!this.open&&now-t0>(kind==='rewarded'?12e3:this.dumb?2e3:6e3)||now-t0>240e3){this.dumb=true;end();}},60);
  const set=ok=>{this.dumb=false;result=ok;settled=performance.now();};
  try{Promise.resolve(kind==='rewarded'?g.showAd('rewarded'):g.showAd()).then(()=>set(true),()=>set(false));}catch(e){set(false);}});},
 demo(kind){return new Promise(done=>{let n=kind==='rewarded'?3:2;const e=$('demo');$('demoT').textContent=kind==='rewarded'?'Reward video':'Ad break';const t=()=>{$('demoN').textContent=n;if(n--<=0){hide('demo');this.won=kind==='rewarded';return done(true);}setTimeout(t,800);};show('demo');t();});},
 async show(kind){if(this.up||!this.live())return false;this.up=true;this.won=false;this.hush(true);let ok=false;jump(false);drop();
  try{ok=await(this.mode==='demo'?this.demo(kind):this.gd(kind));}catch(e){}
  this.up=false;this.ran=ok;this.hush(false);if(ok&&kind==='break')this.pre=true;if(this.mode==='gd'&&kind==='rewarded')setTimeout(()=>this.preload(),1500);return kind==='rewarded'?this.won:ok;},
 brk(after){return after||!this.pre?this.show('break'):Promise.resolve(false);},
 async reward(give){if(this.up)return false;audio();const ok=await this.show('rewarded');if(ok){give();[659,880,1175].forEach((f,i)=>beep(f,.18,'triangle',.12,1,i*.08));}else if(!this.ran)toast(T('noAd'));return ok;}};
window.gdEvent=n=>Ads.event(n);for(const n of window.gdLog||[])Ads.event(n);
const adTag='<span class="ad"><svg class="i"><use href="#film"/></svg>AD</span>';

const MORE='tap|double|more|trial|boost|noAd|plusN|gifts|tomorrow|free|luck|spin|newItem|chest|open|plus20|party|unlock|dday|nextLv|gfx|auto|low|mid|max|cont'.split('|');
const TEXT2={
en:'Tap to start|Double your cheese|+30 seconds|Try for one level|Start with shield and magnet|No ad available right now|+{n} cheese|Daily gifts|New gifts tomorrow|Free|Lucky wheel|Spin|A new item for you!|Treasure chest|Open|+20 seconds|Double cheese for 3 levels|Unlock {n}|Double the daily reward|For your next level|Graphics|Auto|Low|Medium|Max|Continue from checkpoint',
de:'Tippen zum Starten|Käse verdoppeln|+30 Sekunden|Ein Level lang testen|Start mit Schild und Magnet|Gerade keine Werbung verfügbar|+{n} Käse|Tagesgeschenke|Morgen gibt es neue Geschenke|Gratis|Glücksrad|Drehen|Ein neues Teil für dich!|Schatztruhe|Öffnen|+20 Sekunden|3 Level lang doppelter Käse|Freischalten {n}|Tagesbonus verdoppeln|Für dein nächstes Level|Grafik|Auto|Niedrig|Mittel|Max|Weiter ab Checkpoint',
es:'Toca para empezar|Duplica tu queso|+30 segundos|Probar un nivel|Empieza con burbuja e imán|No hay anuncios ahora mismo|+{n} de queso|Regalos diarios|Mañana hay regalos nuevos|Gratis|Rueda de la suerte|Girar|¡Un objeto nuevo para ti!|Cofre del tesoro|Abrir|+20 segundos|Queso doble durante 3 niveles|Desbloquear {n}|Duplica el premio diario|Para tu próximo nivel|Gráficos|Auto|Bajo|Medio|Máx|Seguir desde el punto de control',
fr:'Touche pour commencer|Double ton fromage|+30 secondes|Essayer pour un niveau|Commence avec bulle et aimant|Pas de pub disponible pour l’instant|+{n} fromages|Cadeaux du jour|De nouveaux cadeaux demain|Gratuit|Roue de la chance|Tourner|Un nouvel objet pour toi !|Coffre au trésor|Ouvrir|+20 secondes|Fromage doublé pendant 3 niveaux|Débloquer {n}|Double le bonus du jour|Pour ton prochain niveau|Graphismes|Auto|Bas|Moyen|Max|Reprendre au point de passage',
pt:'Toque para começar|Dobre seu queijo|+30 segundos|Testar por um nível|Comece com bolha e ímã|Nenhum anúncio disponível agora|+{n} queijos|Presentes do dia|Novos presentes amanhã|Grátis|Roda da sorte|Girar|Um item novo para você!|Baú do tesouro|Abrir|+20 segundos|Queijo em dobro por 3 níveis|Desbloquear {n}|Dobrar o prêmio do dia|Para o próximo nível|Gráficos|Auto|Baixo|Médio|Máx|Continuar do ponto de controle',
it:'Tocca per iniziare|Raddoppia il formaggio|+30 secondi|Prova per un livello|Parti con bolla e calamita|Nessuna pubblicità disponibile ora|+{n} formaggi|Regali del giorno|Nuovi regali domani|Gratis|Ruota della fortuna|Gira|Un nuovo oggetto per te!|Forziere|Apri|+20 secondi|Formaggio doppio per 3 livelli|Sblocca {n}|Raddoppia il premio del giorno|Per il prossimo livello|Grafica|Auto|Bassa|Media|Max|Continua dal checkpoint',
nl:'Tik om te starten|Verdubbel je kaas|+30 seconden|Eén level proberen|Start met schild en magneet|Nu geen advertentie beschikbaar|+{n} kaas|Dagcadeaus|Morgen nieuwe cadeaus|Gratis|Geluksrad|Draaien|Een nieuw item voor jou!|Schatkist|Openen|+20 seconden|3 levels lang dubbele kaas|Ontgrendel {n}|Verdubbel de dagbonus|Voor je volgende level|Graphics|Auto|Laag|Middel|Max|Verder vanaf checkpoint',
pl:'Stuknij, aby zacząć|Podwój swój ser|+30 sekund|Wypróbuj na jeden poziom|Start z bańką i magnesem|Brak dostępnej reklamy|+{n} sera|Prezenty dnia|Jutro nowe prezenty|Gratis|Koło fortuny|Zakręć|Nowy przedmiot dla ciebie!|Skrzynia skarbów|Otwórz|+20 sekund|Podwójny ser przez 3 poziomy|Odblokuj {n}|Podwój nagrodę dnia|Na następny poziom|Grafika|Auto|Niska|Średnia|Maks|Od punktu kontrolnego',
tr:'Başlamak için dokun|Peynirini ikiye katla|+30 saniye|Bir bölüm dene|Kalkan ve mıknatısla başla|Şu anda reklam yok|+{n} peynir|Günlük hediyeler|Yarın yeni hediyeler var|Ücretsiz|Şans çarkı|Çevir|Sana yeni bir eşya!|Hazine sandığı|Aç|+20 saniye|3 bölüm boyunca çift peynir|Kilidi aç {n}|Günlük ödülü ikiye katla|Sonraki bölümün için|Grafik|Oto|Düşük|Orta|Maks|Kontrol noktasından devam',
ru:'Нажми, чтобы начать|Удвоить сыр|+30 секунд|Примерить на уровень|Старт со щитом и магнитом|Сейчас нет рекламы|+{n} сыра|Подарки дня|Завтра будут новые подарки|Бесплатно|Колесо удачи|Крутить|Новая вещь для тебя!|Сундук сокровищ|Открыть|+20 секунд|Двойной сыр на 3 уровня|Открыть {n}|Удвоить награду дня|Для следующего уровня|Графика|Авто|Низкая|Средняя|Макс|С контрольной точки',
id:'Ketuk untuk mulai|Gandakan kejumu|+30 detik|Coba satu level|Mulai dengan perisai dan magnet|Iklan belum tersedia|+{n} keju|Hadiah harian|Hadiah baru besok|Gratis|Roda keberuntungan|Putar|Barang baru untukmu!|Peti harta|Buka|+20 detik|Keju ganda selama 3 level|Buka {n}|Gandakan bonus harian|Untuk level berikutnya|Grafis|Auto|Rendah|Sedang|Maks|Lanjut dari titik simpan',
ja:'タップでスタート|チーズを2倍にする|+30秒|1レベルだけ試す|シールドと磁石つきで開始|今は広告がありません|チーズ +{n}|今日のプレゼント|明日また新しいプレゼント|無料|ラッキーホイール|まわす|新しいアイテムをゲット！|宝箱|あける|+20秒|3レベルの間チーズ2倍|ロック解除 {n}|今日のボーナスを2倍にする|次のレベルで使えるよ|グラフィック|自動|低|中|最高|チェックポイントから再開',
ko:'탭하여 시작|치즈 두 배로 받기|+30초|한 레벨 써 보기|보호막과 자석으로 시작|지금은 광고가 없어요|치즈 +{n}|오늘의 선물|내일 새 선물이 있어요|무료|행운의 돌림판|돌리기|새 아이템을 얻었어요!|보물 상자|열기|+20초|3레벨 동안 치즈 두 배|잠금 해제 {n}|일일 보너스 두 배로 받기|다음 레벨에 적용돼요|그래픽|자동|낮음|중간|최고|체크포인트부터 계속',
zh:'点击开始|奶酪翻倍|+30秒|试用一关|带护盾和磁铁开始|暂时没有广告|奶酪 +{n}|每日礼物|明天有新礼物|免费|幸运转盘|转一下|获得新物品！|宝箱|打开|+20秒|3关内奶酪翻倍|解锁 {n}|每日奖励翻倍|下一关生效|画质|自动|低|中|最高|从检查点继续'};
for(const l in TEXT2)TEXT2[l].split('|').forEach((t,i)=>WORDS[l][MORE[i]]=t);

/* daily gifts: the first is free, the rest are one video each */
const GIFTS=[20,30,40,60,100];
const giftsTaken=()=>save.gift&&save.gift.d===dayNum()?save.gift.n:0,giftsLeft=()=>(Ads.live()?GIFTS.length:1)-giftsTaken();
function gifts(){hide('home');show('gift');const n=giftsTaken();$('gl').innerHTML=GIFTS.map((c,i)=>i&&!Ads.live()?'':`<button data-k="${i}" class="${i<n?'got':i===n?'now':''}" ${i===n?'':'disabled'}><svg><use href="#${i<n?'tick':'gbox'}"/></svg><b>${icon('cheese')} ${c}</b><small>${i<n?'':i?adTag:T('free')}</small></button>`).join('');$('gt').textContent=giftsLeft()>0?'':T('tomorrow');wallet();}
function takeGift(){const n=giftsTaken(),give=()=>{save.gift={d:dayNum(),n:n+1};earn(GIFTS[n]);gifts();};if(n===0){audio();give();[659,880,1175].forEach((f,i)=>beep(f,.18,'triangle',.12,1,i*.08));}else Ads.reward(give);}
function earn(n){save.cheese+=n;persist();wallet();toast(T('plusN',n));happyT=1.5;}

/* lucky wheel: one free spin a day, then one per video. Eight equal slices, every slice has the same chance. */
const PRIZE=[['c',15],['s'],['c',30],['m'],['c',60],['i'],['c',20],['c',100]],SLICE=['#e03a2f','#fff3dc','#2b6ea3','#ffe08a','#2f8f56','#fff3dc','#8a5fc4','#ffe08a'],PIC={c:'cheese',s:'bub',m:'magn',i:'gbox'};
let rot=0,spinning=false;
const freeSpin=()=>save.spin!==dayNum(),unowned=()=>Object.keys(SHOP).flatMap(k=>SHOP[k].list.map((g,i)=>g[1]&&!save.own.includes(k+i)?k+i:0).filter(Boolean));
$('disc').innerHTML='<circle cx="100" cy="100" r="99" fill="#1f2f3d"/>'+PRIZE.map(([k,n],i)=>{const a=(i*45-22.5)*Math.PI/180,b=(i*45+22.5)*Math.PI/180,p=q=>`${(100+91*Math.sin(q)).toFixed(1)} ${(100-91*Math.cos(q)).toFixed(1)}`,ink=i&1?'#1f2f3d':'#fff';return`<path d="M100 100L${p(a)}A91 91 0 0 1 ${p(b)}z" fill="${SLICE[i]}"/><g transform="rotate(${i*45} 100 100)" color="${ink}"><use href="#${PIC[k]}" x="${n?87:83}" y="${n?35:22}" width="${n?26:34}" height="${n?26:34}"/>${n?`<text x="100" y="31" text-anchor="middle" font-size="18" font-weight="700" fill="${ink}">${n}</text>`:''}</g>`;}).join('')+'<circle cx="100" cy="100" r="15" fill="#1f2f3d"/><circle cx="100" cy="100" r="9" fill="#ffc93c"/>';
function luckUI(){const f=freeSpin(),b=$('bSpin');b.disabled=spinning;b.classList.toggle('hide',!f&&!Ads.live());b.innerHTML=f?`${T('spin')} <small>${T('free')}</small>`:adTag+' '+T('spin');wallet();}
function luck(){hide('home');show('luck');$('wr').textContent='';luckUI();if(!freeSpin()&&!Ads.live())$('wr').textContent=T('tomorrow');}
/* the prize is saved before the wheel turns, so closing the page never loses it */
function whirl(i=Math.floor(Math.random()*8)){if(spinning)return;spinning=true;let[k,n]=PRIZE[i],id=null;if(k==='i'){const u=unowned();if(u.length){id=u[Math.floor(Math.random()*u.length)];save.own.push(id);}else{k='c';n=150;}}
 if(k==='c')save.cheese+=n;if(k==='s'||k==='m')save.bag[k]++;persist();const w=$('wal').textContent;luckUI();$('wal').textContent=w;$('wr').textContent='';
 rot=(Math.floor(rot/360)+(calm?1:6))*360-i*45;$('disc').style.transform=`rotate(${rot}deg)`;if(!calm)for(let j=0;j<16;j++)beep(700,.03,'square',.03,1,.05+3.1*(j/16)**2);
 setTimeout(()=>{spinning=false;luckUI();happyT=1.5;[659,880,1175].forEach((f,j)=>beep(f,.18,'triangle',.12,1,j*.08));$('wr').innerHTML=k==='c'?`${icon('cheese')} +${n}`:id?`<img src="${picOf(id)}" alt=""> ${T('newItem')}`:`${icon(PIC[k])} ${T('nextLv')}`;},calm?80:3500);}
const spinTap=()=>{if(spinning)return;if(freeSpin()){save.spin=dayNum();whirl();}else Ads.reward(()=>whirl());};
const picOf=id=>WP+PICS[id];

/* treasure chest: after every five finished levels. Small prize free, big prize for a video. */
const CHEST=[25,120];
function chest(){if(save.done<5||$('res').classList.contains('hide')||Ads.up||busy)return;$('cFree').innerHTML=`${T('open')} ${icon('cheese')} +${CHEST[0]}`;$('cAd').innerHTML=`${adTag} ${T('open')} ${icon('cheese')} +${CHEST[1]}`;$('cAd').classList.toggle('hide',!Ads.live());show('chest');[392,523,659].forEach((f,i)=>beep(f,.2,'triangle',.1,1,i*.09));}
function openChest(n){if($('chest').classList.contains('hide'))return;save.done=0;hide('chest');earn(n);[523,659,784,1046].forEach((f,i)=>beep(f,.16,'triangle',.12,1,i*.07));}
