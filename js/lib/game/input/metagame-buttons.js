"use strict";

webclient.component("metagameButtons", {
    controller: ["game", "tableService", "serverMessenger", "gameBroadcaster", function(game, tableService, serverMessenger, gameBroadcaster) {
        var _this = this;

        var self = this;

        self.settingsOpen = function() {
            return game.optionsWindow.showing;
        };
        self.getSettingsText = function() {
            return LANGUAGE.getTabLabels[LobbyTabs.OPTIONS];
        };
        self.toggleSettings = function() {
            return game.optionsWindow.click();
        };
        self.getLogClass = game.optionsModel.getLogClass;

        self.visibleKingdom = false;
        self.getKingdomText = function() {
            return self.visibleKingdom ? getPhrase(Phrases.VIEW_PLAY_AREA) : getPhrase(Phrases.VIEW_KINGDOM);
        };
        self.toggleKingdomViewer = function() {
            self.visibleKingdom = !self.visibleKingdom;
            game.gameArea.shouldShowKingdomViewer = self.visibleKingdom;
        };

        self.quickUndo = function() {
            return game.metaGameModel.quickUndo(1);
        };
        self.getQuickUndoText = function() {
            return getPhrase(Phrases.UNDO);
        };
        self.getUndoText = function() {
            return getPhrase(Phrases.UNDO_BUTTON);
        };
        self.undo = function() {
            if (game.optionsModel.logWeight === 0) {
                _this.game.optionsModel.logWeight = 60;
                _this.game.optionsModel.chatWeight = 40;
                _this.game.optionsModel.normalize();
            }
            game.logModel.logView.showingUndos = !game.logModel.logView.showingUndos;
            gameBroadcaster.send(Events.REDRAW);
        };
        self.iAmPlayer = !isUndefined(game.playerModel.playerMe);
        self.resignOrLeave = function() {
            if (self.iAmPlayer) resign();
            else leave();
        };
        var resign = function resign() {
            if (!game.metaGameModel.shouldShowGameEndedNotification) {
                game.metaGameModel.hasResignRequest = true;
            }
        };
        var leave = function leave() {
            if (game.metaGameModel.shouldShowGameEndedNotification) {} else {
                tableService.leave();
            }
            game.reset();
        };
        self.getSpecTabText = function() {
            return getPhrase(Phrases.SPECTATORS);
        };
        self.getSpectatorIds = function() {
            return tableService.getSpectatorIds();
        };
        self.toggleSpecs = function() {
            game.specView.showing = !game.specView.showing;
            game.optionsModel.updatePanelHeights();
        };
        self.getResignText = function() {
            return self.iAmPlayer ? getPhrase(Phrases.RESIGN) : getPhrase(Phrases.LEAVE);
        };
        self.getResignImage = function() {
            return self.iAmPlayer ? "images/elements/resign-icon.png" : "images/elements/leave-icon.png";
        };

        self.instantRedraw = game.redrawAll;

        self.fullscreenAvailable = function() {
            return document.fullscreenEnabled;
        };
        self.getFullscreenText = function() {
            return "Fullscreen";
        };
        self.isFullscreen = function() {
            return document.fullscreenElement !== null;
        };
        self.toggleFullscreen = function() {
            if (self.isFullscreen()) {
                document.exitFullscreen();
                screen.orientation.unlock();
            } else {
                document.documentElement.requestFullscreen().then(function() {
                    return screen.orientation.lock("landscape");
                });
            }
        };
    }],
    template: "\n\t<div class=\"tab-container\">\n        <div\n          class=\"game-tab unselectable\"\n          ng-class=\"{minimized:!$ctrl.settingsOpen()}\"\n          ng-click=\"$ctrl.toggleSettings()\">\n            <img class=\"log-tab-icon\" src=\"images/elements/settings-icon.png\"></img>\n            <div class=\"tab-hint-text\">{{$ctrl.getSettingsText()}}</div>\n        </div>\n        <div\n          class=\"game-tab unselectable minimized\"\n          ng-if=\"$ctrl.fullscreenAvailable()\"\n          ng-click=\"$ctrl.toggleFullscreen()\">\n            <img class=\"log-tab-icon\" src=\"images/elements/fullscreen-icon.png\"></img>\n            <div class=\"tab-hint-text\">{{$ctrl.getFullscreenText()}}</div>\n        </div>\n        <div\n          class=\"game-tab spec-tab unselectable\"\n          ng-click=\"$ctrl.toggleSpecs()\"\n          ng-class=\"{minimized:!$ctrl.visibleSpecs}\">\n            <img class=\"spec-tab-icon\" src=\"images/elements/spec-icon.png\"></img>\n            <div class=\"spec-tab-count\">{{$ctrl.getSpectatorIds().length}}</div>\n            <div class=\"tab-hint-text\">{{$ctrl.getSpecTabText()}}</div>\n        </div>\n        <div\n          class=\"game-tab unselectable\"\n          ng-click=\"$ctrl.toggleKingdomViewer()\"\n          ng-class=\"{minimized:!$ctrl.visibleKingdom}\">\n            <img class=\"log-tab-icon\" src=\"images/elements/kingdom-icon.png\"></img>\n            <div class=\"tab-hint-text\">{{$ctrl.getKingdomText()}}</div>\n        </div>\n        <div\n          class=\"game-tab unselectable minimized\"\n          ng-if=\"$ctrl.iAmPlayer\"\n          ng-click=\"$ctrl.quickUndo()\">\n            <img class=\"log-tab-icon\" src=\"images/elements/undo-button.png\"></img>\n            <div class=\"tab-hint-text\">{{$ctrl.getQuickUndoText()}}</div>\n        </div>\n        <div\n          class=\"game-tab unselectable\"\n          ng-if=\"$ctrl.iAmPlayer\"\n          ng-click=\"$ctrl.undo()\"\n          ng-class=\"{minimized:!$ctrl.undoIsActive}\">\n            <img class=\"log-tab-icon\" src=\"images/elements/rewind-icon.png\"></img>\n            <div class=\"tab-hint-text\">{{$ctrl.getUndoText()}}</div>\n        </div>\n        <div\n          class=\"game-tab unselectable minimized\"\n          ng-click=\"$ctrl.resignOrLeave()\">\n            <img class=\"log-tab-icon\" ng-src=\"{{$ctrl.getResignImage()}}\"></img>\n            <div class=\"tab-hint-text\">{{$ctrl.getResignText()}}</div>\n        </div>\n    </div>\n    "
});