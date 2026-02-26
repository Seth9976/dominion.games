"use strict";

var _createClass = function() {
    function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
        }
    }
    return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
    };
}();

function _classCallCheck(instance, Constructor) {
    if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
    }
}

function _possibleConstructorReturn(self, call) {
    if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
    }
    return call && (typeof call === "object" || typeof call === "function") ? call : self;
}

function _inherits(subClass, superClass) {
    if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
    }
    subClass.prototype = Object.create(superClass && superClass.prototype, {
        constructor: {
            value: subClass,
            enumerable: false,
            writable: true,
            configurable: true
        }
    });
    if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
}

var TypesLayer = function(_StackViewLayer) {
    _inherits(TypesLayer, _StackViewLayer);

    function TypesLayer(rootNode, cardStack) {
        _classCallCheck(this, TypesLayer);

        var _this = _possibleConstructorReturn(this, (TypesLayer.__proto__ || Object.getPrototypeOf(TypesLayer)).call(this, rootNode, cardStack));

        _this.node.style.zIndex = 5;
        _this.node.classList.add("types-layer");
        return _this;
    }

    _createClass(TypesLayer, [{
        key: "redraw",
        value: function redraw(w, h) {
            var card = this.cardStack.topCard;
            var cardName = card.cardName;
            var cardSize = this.cardStack.cardSize;
            var typesString = cardSize === CardSizes.MINI ? getTranslatedMarkerString(card, this.cardStack) : getTranslatedTypeString(cardName, card.types);
            var color = cardSize === CardSizes.MINI ? cardName.textColor() : cardName.titleColor();
            var isInverted = this.cardStack.hasFilter("inverted-card");
            var shouldHide = cardSize === CardSizes.MICRO || cardName.isBack() || this.cardStack.hasFilter("appears-anonymous") || cardName.isLandscape();
            var isInherited = card.cardName === CardNames.ESTATE && card.types.includes(Types.ACTION);

            if (shouldHide) {
                this.node.classList.add("invisible");
                return;
            } else {
                this.node.classList.remove("invisible");
            }

            var bbox = void 0;
            var proxyName = isInherited ? CardNames.MILL : cardName;
            if (cardSize === CardSizes.MINI) {
                bbox = getCardMarkerBbox(w, proxyName).roundPositions();
            } else if (cardSize === CardSizes.FULL) {
                bbox = getCardTypeBbox(w, proxyName).roundPositions();
            } else {
                this.node.classList.add("invisible");
                return;
            }
            if (isInverted) {
                bbox = getCardNameBbox(w, proxyName, cardSize).roundPositions();
            }
            this.node.style.left = bbox.x + "px";
            this.node.style.top = bbox.y + "px";
            this.node.style.width = bbox.width + "px";
            this.node.style.height = bbox.height + "px";
            this.node.style.color = color;
            this.node.style.fontFamily = LANGUAGE.getEnvironment.hasOwnProperty("titleFont") ? LANGUAGE.getEnvironment.titleFont : "TrajanPro-Bold";
            this.node.style.fontSize = bbox.height * 0.6 + "px";

            fitTextInNode(typesString, this.node, bbox);
        }
    }]);

    return TypesLayer;
}(StackViewLayer);