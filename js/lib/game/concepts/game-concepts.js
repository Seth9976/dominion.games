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

var GameConcept = function() {
    function GameConcept(cards, kingdom) {
        _classCallCheck(this, GameConcept);

        this.cards = cards;
        this.kingdom = kingdom;
        this.uuid = generateUUID();
    }

    _createClass(GameConcept, [{
        key: "toString",
        value: function toString() {
            return this.uuid;
        }
    }]);

    return GameConcept;
}();

var TranslatedGameConcept = function TranslatedGameConcept(title, text) {
    _classCallCheck(this, TranslatedGameConcept);

    this.title = title;
    this.text = text;
};