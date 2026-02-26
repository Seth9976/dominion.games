"use strict";

function getDivWidthByClassName(name) {
    return angular.element(document.getElementsByClassName(name)).prop('offsetWidth');
}

function getDivHeightByClassName(name) {
    return angular.element(document.getElementsByClassName(name)).prop('offsetHeight');
}