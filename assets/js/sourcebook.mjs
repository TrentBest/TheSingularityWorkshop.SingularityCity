const escapeHtml=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
let currentBook,catalogue;
function resolveMarkdownUrl(url){
 const resolved=new URL(url,new URL(currentBook.source,location.href));
 if(resolved.protocol!=="http:"&&resolved.protocol!=="https:")return "#";
 const linkedBook=catalogue.books.find(book=>new URL(book.source,location.href).pathname===resolved.pathname);
 if(linkedBook)return "sourcebook.html?book="+encodeURIComponent(linkedBook.id);
 return resolved.href;
}
function inlineMarkdown(raw){
 let value=escapeHtml(raw);
 value=value.replace(/!\[([^\]]*)\]\(([^)]+)\)/g,(_m,alt,url)=>'<img alt="'+alt+'" src="'+resolveMarkdownUrl(url)+'">');
 value=value.replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_m,label,url)=>{const safe=/^(https?:|mailto:|#)/i.test(url)?url:resolveMarkdownUrl(url);return '<a href="'+safe+'">'+label+'</a>';});
 value=value.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>");
 value=value.replace(/\x60([^\x60]+)\x60/g,"<code>$1</code>");
 return value;
}
function renderMarkdown(source){
 const lines=source.replace(/\r/g,"").split("\n");let html="",paragraph=[],list=null,table=false;
 const flush=()=>{if(paragraph.length){html+="<p>"+paragraph.map(inlineMarkdown).join("<br>")+"</p>";paragraph=[];}};
 const closeList=()=>{if(list){html+="</"+list+">";list=null;}};
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(/^\s*\|/.test(line)){flush();closeList();if(/^\s*\|?\s*:?-{3,}/.test(line))continue;const cells=line.trim().replace(/^\||\|$/g,"").split("|").map(cell=>cell.trim());if(!table){html+="<table><tbody>";table=true;}html+="<tr>"+cells.map(cell=>"<td>"+inlineMarkdown(cell)+"</td>").join("")+"</tr>";continue;}
  else if(table){html+="</tbody></table>";table=false;}
  if(!line.trim()){flush();closeList();continue;}
  if(/^\s*\x60{3}/.test(line)){flush();closeList();const code=[];while(++i<lines.length&&!/^\s*\x60{3}/.test(lines[i]))code.push(lines[i]);html+="<pre><code>"+escapeHtml(code.join("\n"))+"</code></pre>";continue;}
  const heading=line.match(/^(#{1,4})\s+(.+)$/);if(heading){flush();closeList();const level=heading[1].length;html+="<h"+level+">"+inlineMarkdown(heading[2])+"</h"+level+">";continue;}
  if(/^\s*>/.test(line)){flush();closeList();html+="<blockquote>"+inlineMarkdown(line.replace(/^\s*>\s?/,""))+"</blockquote>";continue;}
  const item=line.match(/^\s*(?:[-*+] |\d+\. )(.*)$/);if(item){flush();const nextList=/^\s*\d+\. /.test(line)?"ol":"ul";if(list!==nextList){closeList();list=nextList;html+="<"+list+">";}html+="<li>"+inlineMarkdown(item[1])+"</li>";continue;}
  if(/^---+$/.test(line)){flush();closeList();html+="<hr>";continue;}
  closeList();paragraph.push(line);
 }
 flush();closeList();if(table)html+="</tbody></table>";return html;
}
const id=new URLSearchParams(location.search).get("book");
try{
 catalogue=await(await fetch("data/sourcebooks.json")).json();
 currentBook=catalogue.books.find(item=>item.id===id);if(!currentBook)throw new Error("That sourcebook is not in the City catalogue.");
 const [descriptorResponse,sourceResponse]=await Promise.all([fetch(currentBook.descriptor),fetch(currentBook.source)]);
 if(!descriptorResponse.ok||!sourceResponse.ok)throw new Error("The sourcebook descriptor or authored content could not be loaded.");
 const descriptor=await descriptorResponse.json(),source=await sourceResponse.text();
 document.title=currentBook.title+" | Singularity City";document.querySelector("#title").textContent=currentBook.title;
 document.querySelector("#metadata").textContent="EDITION "+(descriptor.edition||descriptor.version||"—")+" · LOD "+descriptor.lod+" · "+descriptor.id;
 document.querySelector("#status").textContent=(descriptor.status||"draft").toUpperCase();
 const cover=document.querySelector("#cover");cover.src=currentBook.cover;cover.alt=currentBook.title+" sourcebook cover";
 document.querySelector("#book-content").innerHTML=renderMarkdown(source);
}catch(error){document.querySelector("#title").textContent="Sourcebook unavailable";document.querySelector("#book-content").textContent=error.message;}
