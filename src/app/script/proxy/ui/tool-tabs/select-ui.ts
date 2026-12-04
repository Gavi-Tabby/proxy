import { getIconImg, getIconSvg, getIconUrl } from '../../../icon/icon';
import { BB } from '../../../bb/bb';
import { Options } from '../components/options';
import { c } from '../../../bb/base/c';
import { TBooleanOperation, TSelectShape } from '../../select-tool/select-tool';
import { SelectCustom } from '../components/select-custom';
import { LANG } from '../../../language/language';
import { Checkbox } from '../components/checkbox';
import { css } from '../../../bb/base/base';
import { TInterpolationAlgorithm } from '../../px-types';
import { Icon } from '../components/icon';
import { TFreeTransform } from '../../transform/transform-types';
import { webGl2IsSupported } from '../../image-operations/gpu-composite-canvas';
import { InterpolationAlgorithmToggle } from '../components/interpolation-algorithm-toggle';

const modeSelectImg = getIconUrl('select-mode-select');
const modeMoveImg = getIconUrl('select-mode-move');
const duplicateLayerImg = getIconUrl('duplicate-layer');
const warpImg = getIconUrl('select-transform-warp');
const sourceImg = '<img src="' + getIconUrl('select-top-left') + '" alt="SourceImg" width=8></img>';
const endImg = '<img src="' + getIconUrl('select-bottom-right') + '" alt="endImg" width=8></img>';

const colors = {
    "width": "#ff9300",
    "height": "#ad00ff",
    "x": "#ff0025",
    "y": "#0023ff",
"top_l": "#3aeb7e",
    "bot_r": "#ff0078" // activeHighlightColor
}

/**
 * turns text and a color input into a span tag for HTML
 * @param color color (hexcode) 
 * @param text text (string)
 * @returns the span tag
 */

function toSpan(text: String, color: String) {
    return `<span style="color: ${color};">${text}</span>`
}

export type TSelectUiParams = {
    // return false to reject mode-change
    onChangeMode: (mode: TSelectToolMode) => boolean;
    onChangeBooleanOperation: (operation: TBooleanOperation) => void;
    select: {
        shape: TSelectShape; // initial value
        onChangeShape: (shape: TSelectShape) => void;
        onReset: () => void;
        onAll: () => void;
        onInvert: () => void;
    };
    transform: {
        onFlipX: () => void;
        onFlipY: () => void;
        onRotateDeg: (deg: number) => void;
        onClone: () => void;
        onScale: (factor: number) => void;
        onCenter: () => void;
        onMoveToLayer: (index: number) => void;
        onChangeTransparentBackground: (b: boolean) => void;
        onChangeAlgorithm: (algorithm: TInterpolationAlgorithm) => void;
        onChangeConstrain: (isConstrained: boolean) => void;
        onChangeSnapping: (isSnapping: boolean) => void;
        onChangeWarp: (isWarping: boolean) => void;
    };
    onErase: () => void;
    onFill: () => void;
};

export type TSelectToolMode = 'select' | 'transform';

/**
 * Select tool - tool tab
 */
export class SelectUi {
    private readonly onChangeMode: TSelectUiParams['onChangeMode'];
    private readonly rootEl: HTMLElement;
    private isVisible: boolean = true;
    private readonly modeOptions: Options<TSelectToolMode>;
    private hasSelection: boolean = false;
    private selectResetBtn: HTMLButtonElement;
    private positionOutput: HTMLElement;
    private moveToLayerSelect: SelectCustom<string>;
    private transparentBackgroundToggle: Checkbox;
    private algorithmOptions: InterpolationAlgorithmToggle;
    private warpCheckbox: Checkbox;
    private constrainCheckbox: Checkbox;
    private snappingCheckbox: Checkbox;
    private operationOptions: Options<TBooleanOperation>;

    private update(): void {
        this.selectResetBtn.style.display = this.hasSelection ? 'block' : 'none';
    }

    // ----------------------------------- public -----------------------------------

    constructor(p: TSelectUiParams) {
        this.onChangeMode = p.onChangeMode;
        this.modeOptions = new Options<TSelectToolMode>({
            optionArr: [
                {
                    id: 'select',
                    label: c('', [
                        c({
                            content:
                                "<img class='dark-invert' src='" +
                                modeSelectImg +
                                "' height='20'/>" +
                                '<span>' +
                                LANG('select-select') +
                                '</span>',
                            css: {
                                display: 'flex',
                                gap: 5,
                                alignItems: 'center',
                                height: '100%',
                                margin: '10px 4px',
                                justifyContent: 'center',
                            },
                        }),
                    ]),
                },
                {
                    id: 'transform',
                    label: c('', [
                        c({
                            content:
                                "<img class='dark-invert' src='" +
                                modeMoveImg +
                                "' height='20'/>" +
                                '<span>' +
                                LANG('select-transform') +
                                '</span>',
                            css: {
                                display: 'flex',
                                gap: 5,
                                alignItems: 'center',
                                height: '100%',
                                margin: '10px 4px',
                                justifyContent: 'center',
                            },
                        }),
                    ]),
                },
            ],
            initId: 'select',
            onChange: (val) => {
                if (val === 'select') {
                    this.operationOptions.setValue('new');
                }
                updateMode();
            },
            onBeforeChange: (val: TSelectToolMode) => {
                // change to "transform" can be rejected if selection is empty
                return this.onChangeMode(val);
            },
            optionCss: {
                flexGrow: 1,
                flexBasis: 0,
            },
            css: {
                marginBottom: 10,
            },
        });

        // --- select ---
        const selectModeEl = BB.el();

        const selectOptionImageStyle = {
            width: 32,
            height: 32,
        };

        const defaultIm = getIconImg('select-default', selectOptionImageStyle);
        defaultIm.classList.add('dark-invert');
        const unionIm = getIconImg('select-union', selectOptionImageStyle);
        unionIm.classList.add('dark-invert');
        const subtractIm = getIconImg('select-subtract', selectOptionImageStyle);
        subtractIm.classList.add('dark-invert');

        this.operationOptions = new Options<TBooleanOperation>({
            optionArr: [
                {
                    id: 'new',
                    label: defaultIm,
                    title: LANG('select-boolean-replace'),
                },
                {
                    id: 'union',
                    label: unionIm,
                    title: LANG('select-boolean-add'),
                },
                {
                    id: 'difference',
                    label: subtractIm,
                    title: LANG('select-boolean-subtract'),
                },
            ],
            initId: 'new',
            onChange: (v) => {
                p.onChangeBooleanOperation(v);
            },
            css: {
                marginBottom: 10,
            },
        });

        const rectIm = getIconImg('select-shape-rect', selectOptionImageStyle);
        rectIm.classList.add('dark-invert');
        const ellipseIm = getIconImg('select-shape-ellipse', selectOptionImageStyle);
        ellipseIm.classList.add('dark-invert');
        const lassoIm = getIconImg('select-shape-lasso', selectOptionImageStyle);
        lassoIm.classList.add('dark-invert');
        const polyIm = getIconImg('select-shape-poly', selectOptionImageStyle);
        polyIm.classList.add('dark-invert');

        const shapeOptions = new Options<TSelectShape>({
            optionArr: [
                {
                    id: 'rect',
                    label: rectIm,
                    title: LANG('shape-rect'),
                },
                {
                    id: 'ellipse',
                    label: ellipseIm,
                    title: LANG('shape-ellipse'),
                },
                {
                    id: 'lasso',
                    label: lassoIm,
                    title: LANG('select-lasso'),
                },
                {
                    id: 'poly',
                    label: polyIm,
                    title: LANG('select-polygon'),
                },
            ],
            initId: p.select.shape,
            onChange: (val) => {
                p.select.onChangeShape(val);
            },
            css: {
                marginBottom: 10,
            },
        });
        selectModeEl.append(shapeOptions.getElement(), this.operationOptions.getElement());

        const actionRow = BB.el({
            parent: selectModeEl,
            css: {
                display: 'flex',
                gap: 5,
                flexWrap: 'wrap',
            },
        });

        const selectAllBtn = BB.el({
            parent: actionRow,
            tagName: 'button',
            className: 'px-button',
            content: LANG('select-all'),
            onClick: () => p.select.onAll(),
            props: {
                tabIndex: -1,
            },
            css: {
                minHeight: 30,
            },
        });
        const selectInvertBtn = BB.el({
            parent: actionRow,
            tagName: 'button',
            className: 'px-button',
            content: LANG('select-invert'),
            onClick: () => p.select.onInvert(),
            props: {
                tabIndex: -1,
            },
            css: {
                minHeight: 30,
            },
        });
        this.selectResetBtn = BB.el({
            parent: actionRow,
            tagName: 'button',
            content: [
                getIconSvg('remove-layer', {
                    height: 20,
                    marginRight: 3,
                }),
                LANG('select-reset'),
            ],
            className: 'px-button px-button-primary',
            css: {
                paddingRight: 8,
                display: 'none',
            },
            onClick: () => p.select.onReset(),
            props: {
                tabIndex: -1,
            },
        });

        BB.el({
            className: 'grid-hr',
            parent: selectModeEl,
            css: { margin: '10px 0' },
        });

        const actionsWrapper = BB.el({
            parent: selectModeEl,
            css: {
                display: 'flex',
                gap: 5,
            },
        });
        const eraseBtn = BB.el({
            parent: actionsWrapper,
            tagName: 'button',
            className: 'px-button',
            content: LANG('select-erase'),
            onClick: () => p.onErase(),
            props: {
                tabIndex: -1,
            },
        });

        const fillBtn = BB.el({
            parent: actionsWrapper,
            tagName: 'button',
            className: 'px-button',
            content: LANG('select-fill'),
            onClick: () => p.onFill(),
            props: {
                tabIndex: -1,
            },
        });

        // --- transform ---
        const transformModeEl = BB.el({
            css: {
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
            },
        });

        this.positionOutput = BB.el({ css: { fontFamily: 'monospace', fontSize: 13 } });
        transformModeEl.append(this.positionOutput);

        const transformFlipXBtn = BB.el({
            tagName: 'button',
            content: LANG('filter-transform-flip') + ' X',
            className: 'px-button',
            onClick: () => p.transform.onFlipX(),
            props: {
                tabIndex: -1,
            },
        });
        const transformFlipYBtn = BB.el({
            tagName: 'button',
            className: 'px-button',
            content: LANG('filter-transform-flip') + ' Y',
            onClick: () => p.transform.onFlipY(),
            props: {
                tabIndex: -1,
            },
        });
        const rotateNegativeBtn = BB.el({
            tagName: 'button',
            className: 'px-button',
            content: '-90°',
            onClick: () => p.transform.onRotateDeg(-90),
            props: {
                tabIndex: -1,
            },
        });
        const rotatePositiveBtn = BB.el({
            tagName: 'button',
            className: 'px-button',
            content: '+90°',
            onClick: () => p.transform.onRotateDeg(90),
            props: {
                tabIndex: -1,
            },
        });

        const duplicateIcon = new Icon({
            imageUrl: duplicateLayerImg,
            width: 20,
            height: 20,
            darkInvert: true,
        });
        const transformDuplicateBtn = BB.el({
            tagName: 'button',
            className: 'px-button',
            content: [duplicateIcon.getElement(), LANG('select-transform-clone')],
            onClick: () => p.transform.onClone(),
            css: {
                display: 'flex',
                gap: 5,
            },
            props: {
                tabIndex: -1,
            },
        });

        const scaleDoubleBtn = BB.el({
            tagName: 'button',
            className: 'px-button',
            content: '2&times;',
            onClick: () => p.transform.onScale(2),
            props: {
                tabIndex: -1,
            },
        });

        const scaleHalfBtn = BB.el({
            tagName: 'button',
            className: 'px-button',
            content: '&frac12;&times;',
            onClick: () => p.transform.onScale(1 / 2),
            props: {
                tabIndex: -1,
            },
        });

        const centerBtn = BB.el({
            tagName: 'button',
            className: 'px-button',
            content: LANG('center'),
            onClick: () => p.transform.onCenter(),
            props: {
                tabIndex: -1,
            },
        });

        BB.el({
            parent: transformModeEl,
            content: [
                transformDuplicateBtn,
                transformFlipXBtn,
                transformFlipYBtn,
                rotateNegativeBtn,
                rotatePositiveBtn,
                scaleDoubleBtn,
                scaleHalfBtn,
                centerBtn,
            ],
            css: {
                display: 'flex',
                flexWrap: 'wrap',
                gap: 5,
            },
        });

        this.constrainCheckbox = new Checkbox({
            init: true,
            label: LANG('filter-transform-constrain'),
            title: LANG('constrain-proportions'),
            callback: function (b) {
                p.transform.onChangeConstrain(b);
            },
            css: {
                display: 'inline-block',
            },
            name: 'constrain-proportions',
        });
        this.snappingCheckbox = new Checkbox({
            init: true,
            label: LANG('filter-transform-snap'),
            title: LANG('filter-transform-snap-title'),
            callback: function (b) {
                p.transform.onChangeSnapping(b);
            },
            css: {
                display: 'inline-block',
                marginLeft: 10,
            },
            name: 'enable-snapping',
        });
        this.warpCheckbox = new Checkbox({
            init: false,
            isEnabled: webGl2IsSupported(),
            label:
                `<img src="${warpImg}" class="dark-invert" height="23">` +
                LANG('select-transform-warp'),
            callback: (b) => {
                p.transform.onChangeWarp(b);
                // Disable constrain and snapping checkboxes when warping
                this.constrainCheckbox.setEnabled(!b);
                this.snappingCheckbox.setEnabled(!b);
            },
            css: {
                width: 'fit-content',
            },
            name: 'transform-warp',
        });
        transformModeEl.append(this.warpCheckbox.getElement());
        const checkboxWrapper = BB.el();
        checkboxWrapper.append(
            this.constrainCheckbox.getElement(),
            this.snappingCheckbox.getElement(),
        );
        transformModeEl.append(checkboxWrapper);

        this.algorithmOptions = new InterpolationAlgorithmToggle({
            onChange: (algorithm) => {
                p.transform.onChangeAlgorithm(algorithm);
            },
        });
        transformModeEl.append(this.algorithmOptions.getElement());

        this.moveToLayerSelect = new SelectCustom({
            optionArr: [
                ['1', 'Layer 2'],
                ['0', 'Layer 1'],
            ],
            onChange: (val) => {
                p.transform.onMoveToLayer(+val);
            },
            name: 'move-to-layer',
            css: {
                width: '100%',
            },
        });

        transformModeEl.append(
            c(',flex,items-center,gap-5,flexWrap', [
                LANG('select-transform-move-to-layer'),
                this.moveToLayerSelect.getElement(),
            ]),
        );

        this.transparentBackgroundToggle = new Checkbox({
            label: LANG('brush-eraser-transparent-bg'),
            callback: (b) => {
                p.transform.onChangeTransparentBackground(b);
            },
            name: 'enable-transparent-background',
        });
        css(this.transparentBackgroundToggle.getElement(), {
            display: 'inline-block',
        });

        transformModeEl.append(this.transparentBackgroundToggle.getElement());

        const updateMode = () => {
            if (this.modeOptions.getValue() === 'select') {
                this.rootEl.append(selectModeEl);
                transformModeEl.remove();
            } else {
                selectModeEl.remove();
                this.rootEl.append(transformModeEl);
            }
        };

        this.rootEl = BB.el({
            content: [this.modeOptions.getElement()],
            css: {
                margin: '10px 10px 0',
            },
        });
        updateMode();
    }

    setIsVisible(isVisible: boolean): void {
        this.isVisible = isVisible;
        this.rootEl.style.display = this.isVisible ? 'block' : 'none';
        if (this.isVisible) {
            this.operationOptions.setValue('new');
        }
    }

    // returns false if mode-change was rejected
    setMode(mode: TSelectToolMode): boolean {
        return this.modeOptions.setValue(mode);
    }

    setLayers(layers: string[]): void {
        this.moveToLayerSelect.setOptionArr(
            layers
                .map((layer, index) => {
                    return ['' + index, layer] as [string, string];
                })
                .reverse(),
        );
    }

    setMoveToLayer(targetIndex: number | undefined): void {
        this.moveToLayerSelect.setValue(targetIndex === undefined ? undefined : '' + targetIndex);
    }

    setHasSelection(b: boolean): void {
        this.hasSelection = b;
        this.update();
    }

    setBackgroundIsTransparent(b: boolean): void {
        this.transparentBackgroundToggle.setValue(b);
    }

    setAlgorithm(algorithm: TInterpolationAlgorithm): void {
        this.algorithmOptions.setValue(algorithm);
    }

    setFreeTransformTransformation(transform: TFreeTransform): void {
        // marker for later: alphabet
        const x = BB.round(transform.x, 2);
        const y = BB.round(transform.y, 2);
        const height = BB.round(transform.height, 0);
        const width = BB.round(transform.width, 0);

        const toprightCorner_X = x - (width*0.5);
        const toprightCorner_Y = y - (height*0.5);
        const bottomleftCorner_X = x + (width*0.5);
        const bottomleftCorner_Y = y + (height*0.5);

        const rotation = BB.round(transform.angleDeg, 0);
        this.positionOutput.innerHTML = toSpan(`${sourceImg}: (${toprightCorner_X}, ${toprightCorner_Y})`, colors["top_l"]) + ", " + toSpan(`${endImg}: (${bottomleftCorner_X}, ${bottomleftCorner_Y})`, colors["bot_r"]) + "<br>" +
        toSpan(`${LANG('width')}: ${width}`, colors["width"]) + ", " + toSpan(`${LANG('height')}: ${height}`, colors["height"])
        + "<br>" + toSpan(`X: ${x}`, colors["x"]) + ", " + toSpan(`Y: ${y}`, colors["y"]) + ", " + toSpan(`${LANG('filter-transform-rotation')}: ${rotation}°`, colors["top_l"]);
    }

    setShowTransparentBackgroundToggle(show: boolean): void {
        this.transparentBackgroundToggle.getElement().style.display = show ? 'block' : 'none';
    }

    setIsWarping(isWarping: boolean): void {
        this.warpCheckbox.setValue(isWarping);
        this.constrainCheckbox.setEnabled(!isWarping);
        this.snappingCheckbox.setEnabled(!isWarping);
    }

    getIsWarping(): boolean {
        return this.warpCheckbox.getValue();
    }

    getAlgorithm(): TInterpolationAlgorithm {
        return this.algorithmOptions.getValue();
    }

    getElement(): HTMLElement {
        return this.rootEl;
    }

    destroy(): void {
        this.algorithmOptions.destroy();
    }
}
