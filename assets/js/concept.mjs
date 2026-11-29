const params=new URLSearchParams(location.search);
const id=params.get("system");
const text=(selector,value)=>{const node=document.querySelector(selector);if(node)node.textContent=value??"";};
const addItems=(selector,items)=>{const root=document.querySelector(selector);root.replaceChildren();for(const item of items){const node=document.createElement("span");node.textContent=item;root.append(node);}};
const bookLinks={
 residents:[["nonplayer-characters","Nonplayer Characters","People, agency and everyday life"]],
 governance:[["governance-and-civic-administration","Governance & Civic Administration","Institutions, authority and accountability"],["politics-power-and-public-will","Politics, Power & Public Will","Power, representation and legitimacy"],["elections-and-player-participation","Elections & Player Participation","Player participation and elections"]],
 economy:[["governance-and-civic-administration","Governance & Civic Administration","Public budgets and services"]],
 culture:[["nonplayer-characters","Nonplayer Characters","People, relationships and community"]],
 "risk-resilience":[["law-enforcement-and-public-safety","Law Enforcement & Public Safety","Public safety and response"],["justice-courts-and-restitution","Justice, Courts & Restitution","Justice, remedies and accountability"]]
};
try{
 const response=await fetch("data/city-systems.json");
 if(!response.ok)throw new Error("City system catalogue unavailable");
 const catalog=await response.json();
 const system=catalog.systems.find(item=>item.id===id);
 if(!system)throw new Error("Unknown City concept. Return to the system catalogue and choose a valid entry.");
 document.title=system.title+" | Singularity City";
 text("#concept-domain",system.domain);text("#concept-title",system.title);text("#concept-summary",system.summary);
 text("#concept-status",system.status.toUpperCase()+" · "+system.components.length+" DOMAIN COMPONENTS");
 text("#concept-definition",system.summary+" This City-owned domain describes the entities, relationships and decisions that make this part of an inhabited place understandable. It is a structured starting definition, not a claim that every listed capability is already simulated.");
 text("#concept-visualization",system.visualization+" — these are the visual forms that can make the domain inspectable. A view must distinguish source data, derived values and illustrative placeholders.");
 addItems("#concept-components",system.components);
 const measures=document.querySelector("#concept-measures");measures.replaceChildren();
 for(const item of system.measures){const row=document.createElement("div");row.textContent=item;measures.append(row);}
 const links=document.querySelector("#concept-reading");
 const theory=document.createElement("a");theory.href="docs/CIVIL_SYSTEMS_AND_CITY_THEORY.md#"+system.theoryAnchor;theory.textContent="Civil systems theory";
 const note=document.createElement("small");note.textContent="Long-form theory and cross-domain context";theory.append(note);links.append(theory);
 for(const [slug,title,summary] of bookLinks[system.id]||[]){const a=document.createElement("a");a.href="sourcebook.html?book="+encodeURIComponent(slug);a.textContent=title;const small=document.createElement("small");small.textContent=summary;a.append(small);links.append(a);}
 const all=document.createElement("a");all.href="sourcebooks.html";all.textContent="Browse the City sourcebook library";
 const small=document.createElement("small");small.textContent="Open the complete domain library";all.append(small);links.append(all);
}catch(error){text("#concept-title","Concept unavailable");text("#concept-summary",error.message);}
