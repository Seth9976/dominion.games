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

var RankedPlayer = function() {
    function RankedPlayer(namedId, rank, rating, trend) {
        _classCallCheck(this, RankedPlayer);

        this.namedId = namedId;
        this.rank = rank;
        this.rating = rating;
        this.trend = trend;
    }

    _createClass(RankedPlayer, [{
        key: "getName",
        value: function getName() {
            return this.namedId.name;
        }
    }, {
        key: "getRank",
        value: function getRank() {
            return this.rank;
        }
    }, {
        key: "getRating",
        value: function getRating() {
            return this.rating;
        }
    }, {
        key: "getTrend",
        value: function getTrend() {
            return this.trend;
        }
    }]);

    return RankedPlayer;
}();