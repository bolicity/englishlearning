'use strict';
document.querySelector('#reset-checks').addEventListener('click',()=>{document.querySelectorAll('.checks input').forEach(input=>input.checked=false);});
