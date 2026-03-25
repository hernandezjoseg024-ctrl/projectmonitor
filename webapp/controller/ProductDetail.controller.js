sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("projectmonitor.controller.ProductDetail", {
        onInit: function () {
            this.oOwnerComponent = this.getOwnerComponent();
            this.oRouter = this.oOwnerComponent.getRouter();

            // Initialize or access the viewState model
            this.oViewStateModel = this.oOwnerComponent.getModel("viewState");

            if (!this.oViewStateModel) {
                this.oViewStateModel = new JSONModel({
                    isEditable: false
                });
                this.oOwnerComponent.setModel(this.oViewStateModel, "viewState");
            } else {
                // Ensure edit mode is off by default
                this.oViewStateModel.setProperty("/isEditable", false);
            }

            this.oRouter.getRoute("productdetail").attachPatternMatched(this._onProductMatched, this);
        },

        _onProductMatched: function (oEvent) {
            // Reset UI state when navigating to a new product
            this.oViewStateModel.setProperty("/isEditable", false);

            var oObjectPage = this.getView().byId("idProductObjectPageLayout");
            if (oObjectPage) {
                oObjectPage.setShowFooter(false);
            }

            var oEditBtn = this.getView().byId("idEditProductToggleButton");
            if (oEditBtn) {
                oEditBtn.setPressed(false);
            }

            this._productId = oEvent.getParameter("arguments").productId;

            this.getView().bindElement({
                path: "/Nodes(" + this._productId + ")",
                events: {
                    dataRequested: function () {
                        this.getView().setBusy(true);
                    }.bind(this),
                    dataReceived: function () {
                        this.getView().setBusy(false);
                    }.bind(this)
                }
            });
        },

        onEditToggleButtonPress: function (oEvent) {
            var bPressed = oEvent.getParameter("pressed");
            var oObjectPage = this.getView().byId("idProductObjectPageLayout");

            // Update footer visibility
            if (oObjectPage) {
                oObjectPage.setShowFooter(bPressed);
            }

            // Update form editability in the model
            this.oViewStateModel.setProperty("/isEditable", bPressed);
        },

        onSaveButtonPress: function () {
            const oView = this.getView();
            const oModel = oView.getModel();
            const oViewState = this.oViewStateModel;

            // 1. Force any active input to focus out so the model gets the last character typed
            if (document.activeElement && document.activeElement.blur) {
                document.activeElement.blur();
            }

            // 2. Refresh bindings to ensure UI and Model are in sync
            oModel.updateBindings(true);

            /* 3. Check if there are actual changes before calling the MockServer
            if (!oModel.hasPendingChanges()) {
                MessageToast.show("No changes detected");
                this._resetEditMode();
                return;
            }*/

            oView.setBusy(true);

            // 4. Submit changes to MockServer
            oModel.submitChanges({
                success: function (oData) {
                    oView.setBusy(false);

                    // Special check for OData Batch errors in MockServer
                    if (oData && oData.__batchResponses && oData.__batchResponses[0].message) {
                        MessageBox.error("Error saving changes: " + oData.__batchResponses[0].message);
                        return;
                    }

                    MessageToast.show("Changes saved successfully (Mock)");
                    this._resetEditMode();
                }.bind(this),
                error: function (oError) {
                    oView.setBusy(false);
                    MessageBox.error("Technical error: " + oError.message);
                }.bind(this)
            });
        },

        /**
         * Internal helper to reset the UI state after save/cancel
         * @private
         */
        _resetEditMode: function () {
            const oView = this.getView();
            this.oViewStateModel.setProperty("/isEditable", false);
            oView.byId("idProductObjectPageLayout").setShowFooter(false);
            oView.byId("idEditProductToggleButton").setPressed(false);
        },

        onCancelButtonPress: function () {
            var oModel = this.getView().getModel();

            if (oModel.hasPendingChanges()) {
                oModel.resetChanges();
            }

            this.oViewStateModel.setProperty("/isEditable", false);
            this.getView().byId("idProductObjectPageLayout").setShowFooter(false);
            this.getView().byId("idEditProductToggleButton").setPressed(false);

            MessageToast.show("Changes discarded");
        },

        handleFullScreen: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/fullScreen");
            this.oRouter.navTo("productdetail", {
                layout: sNextLayout,
                productId: this._productId
            });
        },

        handleExitFullScreen: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
            this.oRouter.navTo("productdetail", {
                layout: sNextLayout,
                productId: this._productId
            });
        },

        handleClose: function () {
            var sNextLayout = this.oViewStateModel.getProperty("/actionButtonsInfo/midColumn/closeColumn");
            this.oRouter.navTo("master", {
                layout: sNextLayout
            });
        },

        onExit: function () {
            this.oRouter.getRoute("productdetail").detachPatternMatched(this._onProductMatched, this);
        }
    });
});