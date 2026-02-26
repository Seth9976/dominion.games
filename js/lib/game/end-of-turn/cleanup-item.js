"use strict";

webclient.component("cleanupItem", {
    bindings: {
        item: '<',
        showButton: '<',
        items: '<'
    },
    controller: ['gameBroadcaster', function(gameBroadcaster) {
        var _this = this;

        var self = this;

        var size = this.item.cardNames.length;
        self.moveUp = function() {
            var otherItems = _this.items.filter(function(c) {
                return c.ordering === _this.item.ordering - 1;
            });
            if (otherItems.length === 0) throw new Error("This item can't be moved up.");
            otherItems[0].ordering++;
            _this.item.ordering--;
            _this.items.sort(function(a, b) {
                return a.ordering - b.ordering;
            });
        };

        self.moveDown = function() {
            var otherItems = _this.items.filter(function(c) {
                return c.ordering === _this.item.ordering + 1;
            });
            if (otherItems.length === 0) throw new Error("This item can't be moved down.");
            otherItems[0].ordering--;
            _this.item.ordering++;
            _this.items.sort(function(a, b) {
                return a.ordering - b.ordering;
            });
            gameBroadcaster.send(Events.CLEANUP_CHANGE, _this.items);
        };

        self.canBeMovedUp = function() {
            var otherItems = _this.items.filter(function(c) {
                return c.allowsReordering && c.ordering === _this.item.ordering - 1;
            });
            return otherItems.length > 0;
        };

        self.canBeMovedDown = function() {
            if (!_this.item.allowsReordering) return false;
            var otherItems = _this.items.filter(function(c) {
                return c.ordering === _this.item.ordering + 1;
            });
            return otherItems.length > 0;
        };
        self.toggleEnabled = function() {
            return self.item.isEnabled = !self.item.isEnabled;
        };
        self.enable = function() {
            return self.item.isEnabled = true;
        };
        self.disable = function() {
            return self.item.isEnabled = false;
        };
        self.enableText = LANGUAGE.getCleanupAction[self.item.cleanupAction].enableText;
        self.disableText = LANGUAGE.getCleanupAction[self.item.cleanupAction].disableText;
        self.enableStyle = self.item.isEnabled || self.item.cleanupAction === CleanupActions.EXCHANGE ? "" : "grayscale";
        self.getCardStyle = function(i) {
            if (self.item.cleanupAction !== CleanupActions.EXCHANGE) return "";
            if (self.item.isEnabled && i === 0) return "grayscale";
            if (!self.item.isEnabled && i === 1) return "grayscale";
            return "";
        };
        self.showActionButton = self.showButton && self.item.isOptional;
    }],
    template: "<div class=\"cleanup-item {{$ctrl.enableStyle}}\">\n                <div class=\"cleanup-order-container\"\n                     ng-if=\"$ctrl.canBeMovedUp() || $ctrl.canBeMovedDown()\">\n                    <button class=\"cleanup-button cleanup-order-button\" \n                            ng-if=\"$ctrl.canBeMovedUp()\"\n                            ng-style=\"$ctrl.item.upButtonStyle\"\n                            ng-click=\"$ctrl.moveUp()\">&#x21E7;</button>\n                    <button class=\"cleanup-button cleanup-order-button\"\n                            ng-if=\"$ctrl.canBeMovedDown()\" \n                            ng-style=\"$ctrl.item.downButtonStyle\"\n                            style=\"transform: rotate(180deg);\"\n                            ng-click=\"$ctrl.moveDown()\">&#x21E7;</button>\n                </div>\n                <div ng-repeat=\"c in $ctrl.item.cardNames track by $index\"\n                      class=\"cleanup-card {{$ctrl.getCardStyle($index)}}\">\n                    <anonymous-card card-name=\"c\" card-size=\"'mini'\"></anonymous-card>\n                </div>\n                <div class=\"cleanup-enable-container\" ng-if=\"$ctrl.showButton\">\n                    <button class=\"cleanup-button cleanup-action-button\"\n                            ng-show=\"$ctrl.showActionButton\"\n                            ng-class=\"{selected: $ctrl.item.isEnabled}\"\n                            ng-style=\"$ctrl.item.enableButtonStyle\"\n                            ng-click=\"$ctrl.enable()\">{{$ctrl.enableText}}</button>\n                    <button class=\"cleanup-button cleanup-action-button\"\n                            ng-show=\"$ctrl.showActionButton\"\n                            ng-class=\"{selected: !$ctrl.item.isEnabled}\"\n                            ng-style=\"$ctrl.item.disableButtonStyle\"\n                            ng-click=\"$ctrl.disable()\">{{$ctrl.disableText}}</button>\n                </div>\n            </div>"
});