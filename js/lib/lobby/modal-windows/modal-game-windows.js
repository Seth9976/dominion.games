"use strict";

webclient.component("modalGameWindows", {
    controller: ["$scope", function($scope) {}],
    template: "\n            <new-errata-warning></new-errata-warning>\n            <spectator-undo-request></spectator-undo-request>\n            <pending-undo-request></pending-undo-request>\n            <undo-request></undo-request>\n            <resign-request></resign-request>\n            <timeout-request></timeout-request>\n            <game-ended-notification></game-ended-notification>\n            "
});