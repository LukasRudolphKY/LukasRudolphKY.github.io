
const menuButton = document.querySelector('.menu');
menuButton.onclick = () => menuButton.setAttribute('aria-expanded',document.querySelector('nav').classList.toggle('open'));
const topicField = document.querySelector('#project-topic');
if(topicField){
 const topicIndex = Number(new URLSearchParams(location.search).get('topic'));
 if(topicIndex>0 && topicIndex<topicField.options.length)topicField.selectedIndex=topicIndex;
}
