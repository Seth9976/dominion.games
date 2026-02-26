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

var TokenChange = function(_GameStateChange) {
    _inherits(TokenChange, _GameStateChange);

    function TokenChange(game, tokenIndex, zoneIndex, isFlipped) {
        _classCallCheck(this, TokenChange);

        var _this = _possibleConstructorReturn(this, (TokenChange.__proto__ || Object.getPrototypeOf(TokenChange)).call(this));

        _this.game = game;
        _this.tokenIndex = tokenIndex;
        _this.zoneIndex = zoneIndex;
        _this.isFlipped = isFlipped;
        return _this;
    }

    _createClass(TokenChange, [{
        key: "execute",
        value: function execute() {
            var token = this.game.state.tokens[this.tokenIndex];
            var newZone = this.game.state.zones[this.zoneIndex];
            token.process({
                newZone: newZone,
                isFlipped: this.isFlipped
            });
        }
    }], [{
        key: "parse",
        value: function parse(game, reader) {
            var token = reader.readInt();
            var newZone = reader.readInt();
            var isFlipped = reader.readBoolean();
            return new TokenChange(game, token, newZone, isFlipped);
        }
    }]);

    return TokenChange;
}(GameStateChange);