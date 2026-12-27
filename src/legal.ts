import './style.css';
import { ParentUI } from './ui/parent.ts';

const root=document.querySelector<HTMLElement>('#parent-root')!;
const section=document.body.dataset.section==='support'?'support':'privacy';
const parent=new ParentUI(root,()=>{ window.location.href='./index.html'; });
parent.open(section);
