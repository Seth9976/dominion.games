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

var TickerChange = function(_GameStateChange) {
    _inherits(TickerChange, _GameStateChange);

    function TickerChange(game, entry) {
        _classCallCheck(this, TickerChange);

        var _this = _possibleConstructorReturn(this, (TickerChange.__proto__ || Object.getPrototypeOf(TickerChange)).call(this, game));

        _this.entry = entry;
        return _this;
    }

    _createClass(TickerChange, [{
        key: "createAnimation",
        value: function createAnimation() {
            return new TickerChangingAnimation(this);
        }
    }, {
        key: "execute",
        value: function execute() {
            this.game.logModel.ticker = this.entry;
        }
    }], [{
        key: "parse",
        value: function parse(game, reader) {
            var processors = [LogEntry, DecisionEntry];
            var entry = processors[reader.readInt()].parse(reader, -1);
            var isStartGame = reader.readBoolean();
            entry.isStartGame = isStartGame;
            return new TickerChange(game, entry);
        }
    }]);

    return TickerChange;
}(GameStateChange);