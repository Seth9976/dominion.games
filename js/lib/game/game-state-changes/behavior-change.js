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

var BehaviourChange = function(_GameStateChange) {
    _inherits(BehaviourChange, _GameStateChange);

    function BehaviourChange(id, cardName) {
        _classCallCheck(this, BehaviourChange);

        var _this = _possibleConstructorReturn(this, (BehaviourChange.__proto__ || Object.getPrototypeOf(BehaviourChange)).call(this));

        _this.id = id;
        _this.cardName = cardName;
        return _this;
    }

    _createClass(BehaviourChange, [{
        key: "serialize",
        value: function serialize(writer) {
            writer.writeInt(this.id);
            this.cardName.serialize(writer);
        }
    }, {
        key: "execute",
        value: function execute(game) {
            console.error("Received an unused event!");
        }
    }], [{
        key: "parse",
        value: function parse(reader) {
            return new BehaviourChange(reader.readInt(), CardName.parse(reader));
        }
    }]);

    return BehaviourChange;
}(GameStateChange);