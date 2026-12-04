import { getIconUrl } from '../../../icon/icon';
import { BB } from '../../../bb/bb';
import { createImage } from '../../../bb/base/ui';

const proximaImg = getIconUrl('proxima-logo');

export class InfoUi {
    private readonly rootEl: HTMLElement;

    // ----------------------------------- public -----------------------------------
    constructor() {
        this.rootEl = BB.el({
            css: {
                margin: '10px 10px 0',
            },
        });
        // ---- about ----
        
        const versionEl = BB.el({
            parent: this.rootEl,
            css: {
                textAlign: 'center',
            },
            content: [
                `I'm `,
                BB.el({
                    tagName: 'strong',
                    content: 'GavvTabb',
                    css: {
                        'color': 'var(--active-highlight-color)',
                    }
                }),
                `, on the internet 
                I often call myself `,
                BB.el({
                    tagName: 'a',
                    content: 'Proxima',
                    props: {
                        href: 'https://en.wikipedia.org/wiki/Proxima_Centauri',
                        target: '_blank',
                        tabIndex: -1,
                    },
                }),
                 `; the name of the nearest start to
                 the solar system. This creation,
                 Proxy, was made as a pass-time 
                 during school. The intention behind it
                 was to make some aspects of it more
                 personalized to my liking,
                 such as the only brush being the pixel one,
                 or the top-left and bottom-right locations
                 in the select tool.`,
                BB.el({ tagName: 'br' }),
                BB.el({ className: 'grid-hr', css: { margin: '10px 0' } }),
                createImage({
                    alt: 'icon',
                    height: 20,
                    src: proximaImg,
                    css: {
                        verticalAlign: 'middle',
                    },
                }),
                ' Sites',
                BB.el({ tagName: 'br' }),
                BB.el({
                    tagName: 'a',
                    content: 'Pronouns.page',
                    props: {
                        href: 'https://en.pronous.page/@GavvTabb',
                        target: '_blank',
                        tabIndex: -1,
                    },
                }),
                BB.el({ tagName: 'br' }),
                BB.el({
                    tagName: 'a',
                    content: 'The Boxcats Home Page',
                    props: {
                        href: 'https://the-boxcats.com',
                        target: '_blank',
                        tabIndex: -1,
                    },
                }),
            ],
        });
    }

    getElement(): HTMLElement {
        return this.rootEl;
    }
}
