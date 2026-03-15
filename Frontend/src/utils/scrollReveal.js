export default function initScrollReveal(){

const reveals=document.querySelectorAll(".reveal")

function reveal(){

for(let i=0;i<reveals.length;i++){

const windowHeight=window.innerHeight
const elementTop=reveals[i].getBoundingClientRect().top
const elementVisible=120

if(elementTop<windowHeight-elementVisible){

reveals[i].classList.add("active")

}

}

}

window.addEventListener("scroll",reveal)

reveal()

}