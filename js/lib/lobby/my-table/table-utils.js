"use strict";

function getTimerExplanationText(getTimerSettingValue) {
    var timerExplanationText = getPhrase(Phrases.TIMER_EXPLANATION_TEXT);

    timerExplanationText = replaceTimerExplanationTextValues(timerExplanationText, getTimerSettingValue, [TimeSettingsParameters.INITIAL_TIMEOUT, TimeSettingsParameters.START_OF_GAME_ADDED_TIME], [TimerPresetOptions.PATIENT, TimerPresetOptions.FRIENDLY, TimerPresetOptions.HASTY, TimerPresetOptions.RECKLESS], "START");

    timerExplanationText = replaceTimerExplanationTextValues(timerExplanationText, getTimerSettingValue, [TimeSettingsParameters.MAXIMUM_TIME], [TimerPresetOptions.PATIENT, TimerPresetOptions.FRIENDLY, TimerPresetOptions.HASTY, TimerPresetOptions.RECKLESS], "MAX");

    timerExplanationText = replaceTimerExplanationTextValues(timerExplanationText, getTimerSettingValue, [TimeSettingsParameters.START_OF_MY_TURN_ADDED_TIME, TimeSettingsParameters.START_OF_BUY_ADDED_TIME], [TimerPresetOptions.PATIENT, TimerPresetOptions.FRIENDLY, TimerPresetOptions.HASTY, TimerPresetOptions.RECKLESS], "TURN");

    timerExplanationText = replaceTimerExplanationTextValues(timerExplanationText, getTimerSettingValue, [TimeSettingsParameters.FREE_DECISION_TIME], [TimerPresetOptions.PATIENT, TimerPresetOptions.FRIENDLY, TimerPresetOptions.HASTY, TimerPresetOptions.RECKLESS], "FREE");

    timerExplanationText = replaceTimerExplanationTextValues(timerExplanationText, getTimerSettingValue, [TimeSettingsParameters.START_OF_MY_TURN_MINIMUM_TIME], [TimerPresetOptions.PATIENT, TimerPresetOptions.FRIENDLY, TimerPresetOptions.HASTY, TimerPresetOptions.RECKLESS], "MIN");

    return timerExplanationText;
}

function replaceTimerExplanationTextValues(timerExplanationText, getTimerSettingValue, timeSettingsParams, presets, suffix) {
    var result = timerExplanationText;
    presets.forEach(function(preset) {
        var value = 0;
        timeSettingsParams.forEach(function(param) {
            value += getTimerSettingValue(preset, param);
        });
        value /= 1000;
        result = result.map(function(t) {
            return t.replace("{{" + preset.name.toUpperCase() + "_" + suffix + "}}", Intl.NumberFormat().format(value));
        });
    });
    return result;
}