sap.ui.define([
    "sap/ui/core/util/MockServer",
    "sap/base/Log"
], function (MockServer, Log) {
    "use strict";

    return {
        init: function () {
            // Create mock server - match the URI in manifest
            const oMockServer = new MockServer({
                rootUri: "/sap/opu/odata/sap/ZPROJECT_SRV/"
            });

            // simulate against the metadata and mock data
            oMockServer.simulate("../localService/metadata.xml", {
                sMockdataBaseUrl: "../localService/mockdata",
                bGenerateMissingMockData: true
            });
            
            oMockServer.start();

            Log.info("Running the project monitor with mock data");
        }
    };
});