const root=document.querySelector("#library");
try{
 const response=await fetch("data/sourcebooks.json");
 if(!response.ok)throw new Error("Sourcebook catalogue unavailable");
 const data=await response.json();root.replaceChildren();
 for(const book of data.books){
  const a=document.createElement("a");a.className="book";a.href="sourcebook.html?book="+encodeURIComponent(book.id);
  const img=document.createElement("img");img.src=book.cover;img.alt="";
  const code=document.createElement("small");code.textContent="CITY DOMAIN SOURCEBOOK";
  const title=document.createElement("strong");title.textContent=book.title;
  const summary=document.createElement("span");summary.textContent=book.summary;
  const action=document.createElement("b");action.textContent="OPEN SOURCEBOOK ↗";
  a.append(img,code,title,summary,action);root.append(a);
 }
}catch(error){root.textContent=error.message;}
