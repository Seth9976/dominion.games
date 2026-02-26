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

var ProjectBought = function(_GameStateChange) {
    _inherits(ProjectBought, _GameStateChange);

    function ProjectBought(playerIndex, boughtProject) {
        _classCallCheck(this, ProjectBought);

        var _this = _possibleConstructorReturn(this, (ProjectBought.__proto__ || Object.getPrototypeOf(ProjectBought)).call(this));

        _this.playerIndex = playerIndex;
        _this.boughtProject = boughtProject;
        return _this;
    }

    _createClass(ProjectBought, [{
        key: "serialize",
        value: function serialize(writer) {
            writer.writeInt(this.playerIndex);
            this.boughtProject.serialize(writer);
        }
    }, {
        key: "execute",
        value: function execute(game) {
            game.state.players[this.playerIndex].newBoughtProject(this.boughtProject);
        }
    }], [{
        key: "parse",
        value: function parse(game, reader) {
            var playerIndex = reader.readInt();
            var boughtProject = CardName.parse(reader);
            return new ProjectBought(playerIndex, boughtProject);
        }
    }]);

    return ProjectBought;
}(GameStateChange);