"use strict";

webclient.component('tableButtons', {
    bindings: {
        advanced: '='
    },
    controller: ['tableService', function(tableService) {
        var self = this;
        self.leave = function() {
            return tableService.leave();
        };
        self.ready = function() {
            return tableService.ready();
        };
        self.notReady = function() {
            return tableService.notReady();
        };
        self.isHost = function() {
            return tableService.heroIsHost();
        };
        self.isPlayer = function() {
            return tableService.heroIsPlayer();
        };

        self.noSeats = function() {
            return !self.isPlayer() && !tableService.hasOpenSeats();
        };

        self.readyClick = function() {
            if (self.isPlayer()) {
                self.isReady() ? tableService.notReady() : tableService.ready();
            }
        };
        self.act = function() {
            if (self.isPlayer()) {
                tableService.standUp();
            } else {
                if (!self.noSeats()) tableService.sitDown();
            }
        };

        self.isReady = function() {
            return tableService.heroIsReady();
        };

        self.switchView = function() {
            return self.advanced = !self.advanced;
        };

        self.getLeaveText = function() {
            return getPhrase(Phrases.LEAVE_TABLE);
        };
        self.getReadyText = function() {
            return self.isReady() ? getPhrase(Phrases.NOT_READY) : getPhrase(Phrases.READY);
        };
        self.getActText = function() {
            return self.isPlayer() ? getPhrase(Phrases.SPECTATE) : getPhrase(Phrases.PLAY);
        };
        self.getOptionsText = function() {
            return self.advanced ? getPhrase(Phrases.BASIC_OPTIONS) : getPhrase(Phrases.ADVANCED_OPTIONS);
        };
    }],
    template: '\n                <div class=\'table-buttons\'>\n                    <div class=\'lobby-button gold-button\'\n                            ng-class="{\'disabled-button\': !$ctrl.isPlayer()}"\n                            ng-click=\'$ctrl.readyClick()\'>{{$ctrl.getReadyText()}}</div>\n                    <div class=\'lobby-button copper-button\'\n                            ng-class="{\'disabled-button\': $ctrl.noSeats()}"\n                            ng-click=\'$ctrl.act()\'>{{$ctrl.getActText()}}</div>\n                    <div class=\'lobby-button copper-button\'\n                            ng-click=\'$ctrl.leave()\'>{{$ctrl.getLeaveText()}}</div>\n                </div>\n            '
});