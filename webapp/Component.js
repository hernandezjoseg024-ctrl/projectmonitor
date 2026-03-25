sap.ui.define([
    'sap/ui/core/UIComponent',
    "sap/ui/model/odata/v2/ODataModel",
    "./localService/mockserver",
    'sap/ui/model/json/JSONModel',
    'sap/f/FlexibleColumnLayoutSemanticHelper'
], function (UIComponent, ODataModel, mockserver, JSONModel, FlexibleColumnLayoutSemanticHelper) {
    'use strict';

    return UIComponent.extend('projectmonitor.Component', {

        metadata: {
            manifest: 'json'
        },

        init: function () {
            var sODataServiceUrl = "/sap/opu/odata/sap/ZPROJECT_SRV/";

            // 1. Initialize mock server
            mockserver.init(sODataServiceUrl);

            // 2. Set initial ui model
            var oViewStateModel = new JSONModel({
                layout: "OneColumn",
                isEditable: false
            });
            this.setModel(oViewStateModel, "viewState");

            // 3. Setup Theming (Legacy way for compatibility)
            this._setupDynamicTheming();

            // 4. Execute base init FIRST (This loads manifest)
            UIComponent.prototype.init.apply(this, arguments);

            // 5. Create the OData Model manually
            var oModel = new ODataModel(sODataServiceUrl, {
                json: true,
                useBatch: false,
                defaultBindingMode: "TwoWay"
            });
            this.setModel(oModel);

            // 6. Initialize Router
            var oRouter = this.getRouter();
            oRouter.attachBeforeRouteMatched(this._onBeforeRouteMatched, this);
            oRouter.initialize();
        },

        _setupDynamicTheming: function () {
            const oDarkMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

            const fnApplyTheme = (bDark) => {
                const sTheme = bDark ? "sap_fiori_3_dark" : "sap_fiori_3";
                // Standard way for UI5 1.98 and below
                sap.ui.getCore().applyTheme(sTheme);
            };

            fnApplyTheme(oDarkMediaQuery.matches);

            oDarkMediaQuery.addEventListener("change", (e) => {
                fnApplyTheme(e.matches);
            });
        },

        getHelper: function () {
            return this._getFcl().then(function (oFCL) {
                var oSettings = {
                    defaultTwoColumnLayoutType: "TwoColumnsMidExpanded",
                    maxColumnsCount: 2
                };
                return (FlexibleColumnLayoutSemanticHelper.getInstanceFor(oFCL, oSettings));
            });
        },

        _onBeforeRouteMatched: function (oEvent) {
            var oModel = this.getModel("viewState"),
                sLayout = oEvent.getParameters().arguments.layout,
                oNextUIState;

            if (!oModel) { return; }

            if (!sLayout) {
                this.getHelper().then(function (oHelper) {
                    oNextUIState = oHelper.getNextUIState(0);
                    oModel.setProperty("/layout", oNextUIState.layout);
                });
                return;
            }

            oModel.setProperty("/layout", sLayout);
        },

        _getFcl: function () {
            return new Promise(function (resolve, reject) {
                var oRoot = this.getRootControl();
                if (!oRoot) {
                    resolve(null);
                    return;
                }
                var oFCL = oRoot.byId('idFlexibleColumnLayout');
                if (!oFCL) {
                    oRoot.attachAfterInit(function (oEvent) {
                        resolve(oEvent.getSource().byId('idFlexibleColumnLayout'));
                    }, this);
                    return;
                }
                resolve(oFCL);
            }.bind(this));
        }
    });
});