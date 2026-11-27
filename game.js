const $=id=>document.getElementById(id);
const statNames={power:"筋力",speed:"敏捷",stamina:"耐久",magic:"魔力",tech:"技術",sense:"感覚"};
const defaults=()=>({day:1,actions:4,money:300,affection:0,trust:0,guard:70,dependence:0,equality:0,past:0,points:0,exp:0,stats:{power:3,speed:3,stamina:3,magic:3,tech:3,sense:3},seen:[],ngp:0});
let S=defaults(), currentEvent=null;
const events=[
["拾った端末","路地裏で走過が端末を探している。声をかけると、鋭い視線が返ってきた。",["黙って拾って渡す","何を探してるのか聞く","勝手に触らないでおく"]],
["冷たい自販機","自販機の前で走過が小銭を探している。",["小銭を貸す","おすすめを聞く","通り過ぎる"]],
["近道","走過が細い路地へ入っていく。ついていくか迷う。",["少し距離を空けてついていく","呼び止める","別の道へ行く"]],
["落とし物","小さなキーホルダーが落ちている。彼女のものだろうか。",["届ける","本人に確認する","そのままにする"]],
["雨宿り","突然の雨。走過は軒下で空を見ている。",["傘を差し出す","隣で雨が止むのを待つ","何も言わず立ち去る"]],
["甘い匂い","菓子店の前で走過の足が一瞬止まった。",["甘いものが好きなのか尋ねる","小さな菓子を買う","気づかないふりをする"]],
["訓練場","走過が訓練場で一人、端末を操作している。",["手合わせを頼む","操作方法を尋ねる","邪魔しない"]],
["無言の昼食","食堂で隣の席が空いている。走過は一人だ。",["隣に座る","少し離れた席に座る","別の場所へ"]],
["壊れた機械","路地の端末が故障している。走過は苛立っている。",["技術で修理を試す","手伝いを申し出る","放置する"]],
["夜の散歩","夜風の中、走過が一人で歩いている。",["歩幅を合わせる","行き先を尋ねる","声をかけず帰る"]],
["小さな勝負","走過がこちらを見て、退屈そうに言った。",["勝負を挑む","ルールを確認する","断る"]],
["人混み","人混みの中で走過が足を止めた。",["人の少ない道を探す","先に進む","様子を見る"]],
["忘れ物","走過が必要な道具を忘れたらしい。",["貸す","一緒に取りに戻る","気づかないふり"]],
["不機嫌な日","いつもより機嫌が悪そうだ。",["理由を聞かず飲み物を置く","何があったか尋ねる","そっとしておく"]],
["速度勝負","走過が短いコースを指さした。",["敏捷で勝負","安全第一で走る","見学する"]],
["小さな人形","店先の人形を走過がじっと見ていた。",["かわいいと言う","興味があるのか聞く","話題を変える"]],
["静かな場所","走過が人の少ない場所を見つけたらしい。",["隣に座る","景色について話す","先に帰る"]],
["言い過ぎ","走過の言葉が少し刺さった。",["落ち着いて気持ちを伝える","言い返す","話を切り上げる"]],
["手当て","訓練の後、走過の装備に小さな傷がある。",["直し方を尋ねる","手伝えるか聞く","そのままにする"]],
["帰り道","別れ際、走過が一瞬だけこちらを振り返った。",["また明日と言う","今日はありがとうと言う","何も言わず去る"]]];
function log(t){let p=document.createElement("p");p.innerHTML=`<time>DAY ${String(S.day).padStart(2,"0")}</time>${t}`;$("log").prepend(p)}
function relation(){if(S.affection<10)return"他人";if(S.affection<25)return"顔見知り";if(S.affection<45)return"知人";if(S.affection<65)return"友人";if(S.affection<85)return"特別";return"かけがえのない存在"}
function dialogue(){if(S.affection<10)return["「なんか用？」","「誰？」","「邪魔」","「つまんな」","「ウザ」"][S.day%5];if(S.affection<30)return["「だからなに？」","「別に良くない？」","「私も急いでんだけど」","「早くしてくれる？」"][S.day%4];if(S.affection<60)return["「……それで、どうしたの？」","「あんたって変な人」","「少しなら付き合うけど」"][S.day%3];return["「少し…そばに居て」","「早く…行こ？」","「ここいいでしょ」","「そういうの良いから…」"][S.day%4]}
function render(){ $("dayLabel").textContent=`DAY ${String(S.day).padStart(2,"0")}`;$("affection").textContent=S.affection;$("trust").textContent=S.trust;$("guard").textContent=S.guard;$("money").textContent="¥"+S.money.toLocaleString();$("relationText").textContent=relation();$("affBar").style.width=Math.min(100,S.affection)+"%";$("dialogue").textContent=dialogue();$("points").textContent=S.points+" pt";$("actionCount").textContent=`行動 ${S.actions} / 4`;$("dependence").textContent=S.dependence;$("equality").textContent=S.equality;$("past").textContent=S.past;$("combatScore").textContent=Object.values(S.stats).reduce((a,b)=>a+b,0);$("stats").innerHTML=Object.entries(S.stats).map(([k,v])=>`<div class="stat"><span>${statNames[k]}</span><b>${v}</b></div>`).join("");$("growControls").innerHTML=Object.entries(statNames).map(([k,n])=>`<button data-grow="${k}">＋ ${n}</button>`).join("");document.querySelectorAll("[data-grow]").forEach(b=>b.onclick=()=>grow(b.dataset.grow));}
function spend(){if(S.actions<=0){$("actionResult").textContent="今日の行動回数はもう残っていない。日付を進めよう。";return false}S.actions--;return true}
function result(t){$("actionResult").textContent=t;log(t);render()}
function grow(k){if(S.points<=0)return result("成長ポイントが足りない。鍛錬でポイントを獲得しよう。");S.points--;S.stats[k]++;result(`${statNames[k]}が1上昇した。自分の望む方向へ成長している。`)}
function modal(title,body,choices,callback){$("modalTitle").textContent=title;$("modalText").textContent=body;$("modalChoices").innerHTML="";choices.forEach((c,i)=>{let b=document.createElement("button");b.textContent=c;b.onclick=()=>{callback(i);$("modal").classList.add("hidden")};$("modalChoices").append(b)});$("modal").classList.remove("hidden")}
function action(type){if(!spend())return;
if(type==="talk"){let n=Math.random();let a=n<.35?3:2;S.affection+=a;S.trust+=n<.55?2:1;S.guard=Math.max(0,S.guard-1);result(`短い会話を交わした。好感度 +${a} / 信用度 +${n<.55?2:1}。`)}
if(type==="gift"){if(S.money<100){S.actions++;return result("贈り物を買うお金が足りない。")};S.money-=100;let bonus=Math.random()<.25?8:4;S.affection+=bonus;S.trust+=2;S.guard=Math.max(0,S.guard-2);result(`小さな甘味を渡した。彼女は「……別に、嫌いじゃない」と受け取った。好感度 +${bonus} / 信用度 +2。`);setPortrait(2)}
if(type==="work"){let earn=35+S.stats.tech*5+S.stats.power*2+Math.floor(Math.random()*35);S.money+=earn;S.exp+=2;result(`短期の仕事をこなした。報酬 ¥${earn}。技術や筋力が高いほど稼ぎやすい。`)}
if(type==="train"){let keys=Object.keys(S.stats),k=keys[Math.floor(Math.random()*keys.length)];S.exp+=3;S.points++;result(`鍛錬を行った。成長ポイント +1。${statNames[k]}の経験も蓄積した。`)}
if(type==="date"){let n=Math.random();S.affection+=n<.3?6:3;S.trust+=3;S.dependence+=n<.2?2:1;S.guard=Math.max(0,S.guard-3);result("人の少ない場所へ出かけた。会話は少なかったが、帰り道は少しだけ歩調が揃った。好感度 +3 / 信用度 +3。");setPortrait(S.affection>25?8:3)}
if(type==="battle"){let power=S.stats.power+S.stats.speed+S.stats.stamina+S.stats.magic+S.stats.tech+S.stats.sense;let roll=Math.floor(Math.random()*12);let score=power+roll;let win=score>=45;S.exp+=3;if(win){S.money+=80;S.equality+=2;S.affection+=2;result(`模擬戦に勝利！能力合計 ${power} + ランダム補正 ${roll}。報酬 ¥80 / 好感度 +2。`)}else{S.trust+=1;result(`惜敗…。能力合計 ${power} + ランダム補正 ${roll}。敗北から経験を得た。信用度 +1。`)}}
}
function setPortrait(n){$("portrait").src=`assets/走過_${String(n).padStart(2,"0")}.webp`}
function nextDay(){S.day++;S.actions=4;let ev=events.filter((e,i)=>!S.seen.includes(i));if(ev.length&&Math.random()<.7){let item=ev[Math.floor(Math.random()*ev.length)],idx=events.indexOf(item);S.seen.push(idx);modal("RANDOM EVENT / "+item[0],item[1],item[2],choice=>{let gains=[{a:3,t:2,g:-2},{a:2,t:3,g:-3},{a:0,t:0,g:1}][choice];S.affection+=gains.a;S.trust+=gains.t;S.guard=Math.max(0,S.guard+gains.g);S.past+=choice===0?1:0;log(`イベント「${item[0]}」が発生。選択結果を記録した。`);render()})}else log("新しい一日が始まった。");render()}
function save(){localStorage.setItem("blueheart_save",JSON.stringify(S));result("セーブしました。")}
function load(){let v=localStorage.getItem("blueheart_save");if(!v)return result("セーブデータがありません。");S=JSON.parse(v);result("セーブデータを読み込みました。")}
function ngp(){modal("NEW GAME PLUS","現在の関係と日数をリセットし、成長した能力の一部と所持金の一部を引き継ぎます。実行しますか？",["引き継いで始める","キャンセル"],i=>{if(i!==0)return;let old=S;S=defaults();S.ngp=old.ngp+1;S.money=300+Math.floor(old.money*.35);S.stats=Object.fromEntries(Object.keys(old.stats).map(k=>[k,3+Math.floor((old.stats[k]-3)*.3)]));S.points=Math.floor(old.points*.25);log(`強くてニューゲーム ${S.ngp}周目。資金と能力の一部を引き継いだ。`);render();setPortrait(1)})}
document.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>action(b.dataset.action));$("nextDay").onclick=nextDay;$("saveBtn").onclick=save;$("loadBtn").onclick=load;$("ngpBtn").onclick=ngp;$("closeModal").onclick=()=>$("modal").classList.add("hidden");render();log("ゲーム開始。飛雷走過との関係を築こう。まずは行動を選択。");