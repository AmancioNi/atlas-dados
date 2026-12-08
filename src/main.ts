import './styles/fontes';
import './styles/base.css';
import './styles/cursor.css';
import './styles/microinteracoes.css';
import { iniciarApp } from './app';

const raiz = document.querySelector<HTMLElement>('#app');
if (raiz) iniciarApp(raiz);
