sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("projectmonitor.controller.App", {
        onInit: function () {
            this.oOwnerComponent = this.getOwnerComponent();
            this.oRouter = this.oOwnerComponent.getRouter();
            this.oRouter.attachRouteMatched(this.onRouteMatched, this);

            // 1. Initialize the layout model
            // This is the model the App.view.xml is looking for: layout="{/layout}"
            var oViewModel = new JSONModel({
                layout: "OneColumn"
            });
            this.getView().setModel(oViewModel, "mainView");
            
            this.currentRouteName = null;
            this.currentIDParamName = null;
            this.currentIDValue = null;
        },

        onRouteMatched: function (oEvent) {
            var sRouteName = oEvent.getParameter("name"),
                oArguments = oEvent.getParameter("arguments");

            this._updateUIElements();

            // 2. Update the layout property in the model
            // This is what triggers the visual change from 1 column to 2 columns
            if (oArguments.layout) {
                this.getView().getModel("mainView").setProperty("/layout", oArguments.layout);
            } else {
                this.getView().getModel("mainView").setProperty("/layout", "OneColumn");
            }
            
            this.currentRouteName = sRouteName;
            
            if (oArguments.projectId) {
                this.currentIDParamName = "projectId";
                this.currentIDValue = oArguments.projectId;
            } else if (oArguments.productId) {
                this.currentIDParamName = "productId";
                this.currentIDValue = oArguments.productId;
            } else if (oArguments.addonId) {
                this.currentIDParamName = "addonId";
                this.currentIDValue = oArguments.addonId;
            } else if (oArguments.customizingId) {
                this.currentIDParamName = "customizingId"; 
                this.currentIDValue = oArguments.customizingId;
            } else {
                this.currentIDParamName = null;
                this.currentIDValue = null;
            }
        },

        onFlexibleColumnLayoutStateChange: function (oEvent) {
            var bIsNavigationArrow = oEvent.getParameter("isNavigationArrow"),
                sLayout = oEvent.getParameter("layout"),
                oNavParameters = {layout: sLayout};

            this._updateUIElements();

            // Update the model when the user manually changes the layout (arrows)
            this.getView().getModel().setProperty("/layout", sLayout);
            
            if (bIsNavigationArrow && this.currentRouteName !== "master") {
                if (this.currentIDParamName && this.currentIDValue) {
                     oNavParameters[this.currentIDParamName] = this.currentIDValue;
                }
                
                this.oRouter.navTo(this.currentRouteName, oNavParameters, {}, true);
            }
        },

        // Update the close/fullscreen buttons visibility
        _updateUIElements: function () {            
            var oModel = this.oOwnerComponent.getModel("viewState"), 
                oUIState;
            this.oOwnerComponent.getHelper().then(function(oHelper) {
                oUIState = oHelper.getCurrentUIState();
                if (oModel) {
                    oModel.setData(oUIState);
                }
            });
        },

        onExit: function () {
            this.oRouter.detachRouteMatched(this.onRouteMatched, this);
        }
    });
});