sap.ui.define([
    "projectmonitor/localService/mockserver"
], function (mockserver) {
    "use strict";

    // Initialize the mock server
    mockserver.init();

    // Initialize the component
    sap.ui.require(["sap/ui/core/ComponentSupport"]);
});