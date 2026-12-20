import { saveSettings, type Settings, type Quality } from '../core/settings';

export function mountSettings(panel:HTMLElement,settings:Settings,onChange:()=>void):void {
 const section=document.createElement('section');section.className='settings-panel';
 section.innerHTML='<h2>遊戲設定</h2><label>畫面品質<select name="quality"><option value="low">流暢</option><option value="medium">均衡</option><option value="high">高品質</option></select></label><label>音效音量<input name="volume" type="range" min="0" max="1" step="0.05"></label><label>視角靈敏度<input name="sensitivity" type="range" min="0.3" max="2.5" step="0.1"></label>';
 const quality=section.querySelector<HTMLSelectElement>('select')!;
 const volume=section.querySelector<HTMLInputElement>('[name=volume]')!;
 const sensitivity=section.querySelector<HTMLInputElement>('[name=sensitivity]')!;
 quality.value=settings.quality;volume.value=String(settings.volume);sensitivity.value=String(settings.sensitivity);
 const update=()=>{settings.quality=quality.value as Quality;settings.volume=Number(volume.value);settings.sensitivity=Number(sensitivity.value);saveSettings(settings);onChange();};
 quality.addEventListener('change',update);volume.addEventListener('input',update);sensitivity.addEventListener('input',update);
 panel.insertBefore(section,panel.querySelector('button'));
}
