import { getIconSvg, getIconUrl } from '../../../icon/icon';
import { BB } from '../../../bb/bb';
import proxyLogoImg from 'url:/src/app/img/proxy-logo.png';
import { LANG } from '../../../language/language';
import { PointerListener } from '../../../bb/input/pointer-listener';
import { css } from '../../../bb/base/base';

import newImageImg from 'url:/src/app/img/ui/new-image.png';
import importImg from 'url:/src/app/img/ui/import.png';
import exportImg from 'url:/src/app/img/ui/export.png';
const shareImg = getIconUrl('reload-icon');

let stopSendingTheSameConsoleLog = false;

/**
 * a function that does nothing ¯\_(ツ)_/¯
 */

function doNothing(): void {
    if (!stopSendingTheSameConsoleLog) {
        console.log("hallo I am a button that does nothing, ohhohoho!");
        stopSendingTheSameConsoleLog = !stopSendingTheSameConsoleLog;
    }
}

/**
 * Topmost row of buttons in toolspace (with the app logo)
 */
export class ToolspaceTopRow {
    private readonly rootEl: HTMLElement;

    // ----------------------------------- public -----------------------------------
    constructor(p: {
        logoImg?: string;
        onLogo: () => void;
        onNew: () => void;
        onImport: () => void;
        onSave: () => void;
        onShare: () => void;
        onHelp: () => void;
    }) {
        this.rootEl = BB.el({
            className: 'px-toolspace-row',
            css: {
                height: 36,
                display: 'flex',
            },
        });

        function createButton(p: {
            onClick: () => void;
            title: string;
            image?: string;
            content?: HTMLElement | SVGSVGElement;
            contain: boolean;
            extraPadding?: number;
            darkInvert?: boolean;
        }): {
            el: HTMLElement;
            pointerListener: PointerListener;
        } {
            const padding = 6 + (p.extraPadding ? p.extraPadding : 0);
            const el = BB.el({
                className: p.title != 'spacer' ? 'toolspace-row-button nohighlight' : '',
                title: p.title != 'spacer' ? p.title : '',
                onClick: p.onClick,
                css: {
                    padding: p.contain ? padding + 'px 0' : '',
                },
            });
            if (p.content) {
                el.append(p.content);
            } else {
                const im = BB.el({
                    className: p.darkInvert ? 'dark-invert' : undefined,
                    id: 'px-logo-button-im',
                    css: {
                        backgroundImage: "url('" + p.image + "')",
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center',
                        backgroundSize: p.contain ? 'contain' : '',
                        //filter: 'grayscale(1)',
                        height: '100%',
                    },
                });
                im.style.pointerEvents = 'none';
                el.append(im);
            }
            const pointerListener = new BB.PointerListener({
                // because :hover causes problems w touch
                target: el,
                onEnterLeave: function (isOver) {
                    if (p.title != 'spacer') {
                        el.classList.toggle('toolspace-row-button-hover', isOver);
                    }
                },
            });
            return {
                el,
                pointerListener,
            };
        }

        const logoButton = createButton({
            onClick: p.onLogo,
            title: LANG('home'),
            image: p.logoImg ?? proxyLogoImg,
            contain: true,
            darkInvert: true,
        });
        logoButton.el.classList.add('px-tool-row-border-right');
        css(logoButton.el, {
            width: 46,
        });
        const newButton = createButton({
            onClick: p.onNew,
            title: LANG('file-new'),
            image: newImageImg,
            extraPadding: 0,
            contain: true,
        });
        const importButton = createButton({
            onClick: p.onImport,
            title: LANG('file-import'),
            image: importImg,
            extraPadding: 0,
            contain: true,
        });
        const saveButton = createButton({
            onClick: p.onSave,
            title: LANG('file-save'),
            image: exportImg,
            extraPadding: 0,
            contain: true,
        });

        const shareButton = createButton({
            onClick: () => {
                document.location.href="/";
            },
                title: "reset",
                image: shareImg,
                contain: true,
                darkInvert: true,
            });
        const helpButton = createButton({
            onClick: () => {
                doNothing();
            },
            title: 'spacer',
            content: getIconSvg('empty-svg-of-despair', {
                width: 24,
                height: 24,
                margin: '0 auto',
            }),
            contain: true,
        });
        helpButton.el.style.flexBasis = '0';

        BB.append(this.rootEl, [
            logoButton.el,
            newButton.el,
            importButton.el,
            saveButton.el,
            helpButton.el,
            shareButton.el,
        ]);
    }

    setLogo(logoImg: string, isPixelated?: boolean, keepOriginalColors?: boolean): void {
        const el = document.getElementById('px-logo-button-im');
        if (el) {
            el.style.backgroundImage = "url('" + logoImg + "')";
            el.style.imageRendering = isPixelated ? 'pixelated' : '';
            el.classList.toggle('dark-invert', !keepOriginalColors);
        }
    }

    getElement(): HTMLElement {
        return this.rootEl;
    }
}
