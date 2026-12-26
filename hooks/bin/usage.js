import{createRequire as __cr}from'module';const require=__cr(import.meta.url);
import{closeSync as N,mkdirSync as T,openSync as R,readSync as g,renameSync as z,rmSync as O,statSync as $,writeFileSync as C}from"node:fs";function d(){let e=[];for(;;){let n=Buffer.alloc(65536),s=0;try{s=g(0,n,0,n.length,null)}catch(t){if(t.code==="EAGAIN"){u(5);continue}if(t.code!=="EOF")throw t}if(!s)return Buffer.concat(e).toString("utf8");e.push(n.subarray(0,s))}}var y=new Int32Array(new SharedArrayBuffer(4)),u=e=>Atomics.wait(y,0,0,e);import{createReadStream as S}from"node:fs";import{createInterface as P}from"node:readline";import{readdirSync as _,readFileSync as ie}from"node:fs";import{join as h}from"node:path";var b=`
aarav aarati aashish aayush abhishek aditi aditya ajay akash akshay alisha amit amrita anil anisha anjali ankit anuj anup
anusha arjun aryan ashok asmita babita bibek bijay bikash bimala binod binita bipin birendra deepak deepika dhiraj dipesh
dipika gaurav gita gopal hari himal ishaan ishita jyoti kabita kamal kiran krishna kritika kumar laxmi madhav mahesh manish
manisha manoj meena milan mina mohan nabin nirajan nirmala nisha nitesh pooja pradeep prakash pramila prasanna prashant
prem priya rabin rachana rahul rajan rajesh rakesh ram ramesh rashmi ravi rekha ritu rohan roshan sabina sachin sagar
sajan samir sandeep sangita sanjay santosh sarita saroj shanti shiva shreejal shyam sita subarna sudip sujan sujata sulav
suman sunil sunita suraj suresh sushil sushma suryanshu sweta tara umesh usha yogesh yuvraj anita bishnu dinesh ganesh
kamala laxman puja radha rupa sabin samjhana sapana shristi srijana sunaina utsav
aaron abigail adam adrian aiden alan albert alex alexander alexandra alice alicia allison amanda amber amelia amy andrea
andrew angela anna anthony antonio ashley austin barbara benjamin beth betty brandon brenda brian brittany bruce bryan
caleb cameron carl carlos carmen carol caroline catherine charles charlotte chloe chris christian christina christine
christopher claire cody connor craig crystal cynthia daniel danielle david deborah debra denise dennis derek diana diane
donald donna dorothy douglas dylan edward elena elijah elizabeth ella emily emma eric erica ethan eugene evelyn gabriel
gary george gerald gloria gregory hannah harold harry heather helen henry isaac isabella jack jacob jacqueline james
jamie jane janet janice jared jasmine jason jeffrey jennifer jeremy jessica joan joe john jonathan jordan jose joseph
joshua joyce juan judith julia julie justin karen katherine kathleen kathryn kayla keith kelly kenneth kevin kimberly
kyle laura lauren linda lisa logan lucas luis madison margaret maria marie marilyn martha mary matthew megan melissa
michael michelle miguel mohammed muhammad nancy natalie nathan nicholas nicole noah olivia oliver pamela patricia patrick
paul peter philip rachel ralph raymond rebecca richard robert roger ronald rose russell ryan samantha samuel sandra sara
sarah scott sean sharon shirley sophia stephanie stephen steven susan teresa thomas timothy tyler victoria vincent
virginia walter wayne william zachary ahmed ali fatima hassan omar wei li ming yuki hiroshi kenji sakura ananya rohit
vikram neha pradip sneha arun kavita vijay sunita lakshmi aisha diego sofia mateo lucia
`,A=new Set(b.split(/\s+/).filter(Boolean)),w=`
acharya adhikari aryal baral basnet bhandari bhattarai bhusal bista bohara budhathoki chaudhary chhetri dahal devkota dhakal
dhungana gautam ghale ghimire giri gurung joshi kafle karki katuwal kc khadka khanal koirala kunwar lama limbu magar maharjan
malla manandhar neupane newar oli pandey pant parajuli paudel pokharel poudel pradhan rai rana regmi rijal sapkota sharma
sherpa shah shahi shakya shrestha silwal subedi tamang thakuri thapa tiwari upadhyay upreti yadav sah mahato chaudhari
singh kumar verma gupta patel reddy iyer nair das bose mukherjee chatterjee banerjee mehta shah agarwal jain kapoor khan
smith johnson williams brown jones garcia miller davis rodriguez martinez hernandez lopez gonzalez wilson anderson taylor
thomas moore jackson martin lee thompson white harris clark lewis robinson walker young allen king wright scott hill green
adams baker nelson carter mitchell roberts turner phillips campbell parker evans edwards collins stewart morris murphy cook
rogers morgan cooper peterson reed bailey bell kelly howard ward cox richardson wood watson brooks bennett gray james hughes
price sanders myers long ross foster chen wang zhang liu yang huang zhao wu zhou nguyen tran pham kim park choi tanaka suzuki
sato watanabe muller schmidt schneider fischer weber meyer wagner becker dubois moreau laurent rossi russo ferrari esposito
`,x=new Set(w.split(/\s+/).filter(Boolean)),E=new Set(`the a an and or of in on at to for from by with dear mr mrs ms dr prof
team project company group bank street road hall park west east north south new old main mount lake river city state
university college school hospital hotel restaurant cafe store shop market center centre office department ministry
january february march april may june july august september october november december monday tuesday wednesday thursday
friday saturday sunday report invoice order customer client user account total grand`.split(/\s+/).filter(Boolean));var k=["PASTE","PRIVATE_KEY","JWT","API_KEY","SECRET","OTP","IBAN","CARD","EMAIL","NP_CITIZENSHIP","NP_PAN","NP_PHONE","PHONE","PERSON"],K=new Map(k.map((e,n)=>[e,n]));var l="[A-Z][a-z]+(?:['-][A-Z]?[a-z]+)?",V=new RegExp(`\\b(?=(${l})((?: ${l}){1,2})\\b)`,"g"),M=new RegExp(`\\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|Dear|Shri|Smt|Sushri)\\.? (${l}(?: ${l}){1,2})\\b`,"g");function m(e){let n=[e],s=(t,i)=>{let a;try{a=_(t,{withFileTypes:!0})}catch{return}for(let o of a)o.isDirectory()&&i<3?s(h(t,o.name),i+1):o.name.endsWith(".jsonl")&&n.push(h(t,o.name))};return s(e.replace(/\.jsonl$/,""),0),n}var v=10*6e4;async function f(e){let n=new Map,s=0;for(let i of m(e)){let a=0;for await(let o of P({input:S(i)})){let r;try{r=JSON.parse(o)}catch{continue}if(r?.type!=="user"&&r?.type!=="assistant")continue;r.message?.usage&&n.set(r.message.id,r.message.usage);let c=Date.parse(r.timestamp);if(i!==e||!c)continue;(r.type==="assistant"||Array.isArray(r.message?.content)&&r.message.content.some(p=>p?.type==="tool_result"))&&a&&c>a&&(s+=Math.min(c-a,v)),a=Math.max(a,c)}}let t=i=>[...n.values()].reduce((a,o)=>a+(Number(o[i])||0),0);return{written:t("output_tokens"),read:t("input_tokens")+t("cache_creation_input_tokens"),reread:t("cache_read_input_tokens"),ms:s}}process.stdout.write(JSON.stringify(await f(String(JSON.parse(d()).transcript))));
