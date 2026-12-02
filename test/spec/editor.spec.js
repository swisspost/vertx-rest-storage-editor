describe("editor last-loaded timestamp", function() {
    var originals;
    var fixture;

    function createEditor() {
        var session = {
            value: "",
            setMode: jasmine.createSpy("setMode"),
            setValue: function(value) { this.value = value; },
            getValue: function() { return this.value; },
            setTabSize: jasmine.createSpy("setTabSize"),
            setUseSoftTabs: jasmine.createSpy("setUseSoftTabs")
        };
        return {
            session: session,
            getSession: function() { return session; },
            setTheme: jasmine.createSpy("setTheme"),
            navigateTo: jasmine.createSpy("navigateTo"),
            commands: { addCommand: jasmine.createSpy("addCommand") }
        };
    }

    function response(contentType) {
        return {
            status: 200,
            statusText: "OK",
            getResponseHeader: function() { return contentType; }
        };
    }

    function timestampText() {
        return "Last loaded: " + new Date().toLocaleString(undefined, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            timeZoneName: "short"
        });
    }

    function freezeTime() {
        jasmine.clock().install();
        jasmine.clock().mockDate(new Date(2020, 0, 2, 3, 4, 5));
    }

    beforeEach(function() {
        originals = {
            uri: window.uri,
            binary: window.binary,
            defaultType: window.defaultType,
            postMode: window.postMode,
            mimeTypes: window.mimeTypes,
            mimeTypesByExtension: window.mimeTypesByExtension,
            editor: window.editor,
            ace: window.ace,
            validate: window.validate,
            cookie: $.cookie
        };
        fixture = $("<div><input id='sourceUrl' value='#/resource.txt'><div id='last-loaded'></div><div id='editor'></div><div id='log'></div><div id='title'></div><div id='headers'></div></div>").appendTo("body");
        window.uri = "/resource.txt";
        window.binary = false;
        window.defaultType = "text/plain";
        window.postMode = false;
        window.mimeTypes = { "text/plain": ["txt"] };
        window.mimeTypesByExtension = { txt: "text/plain" };
        window.editor = createEditor();
        window.ace = { edit: jasmine.createSpy("edit").and.returnValue(window.editor) };
        window.validate = jasmine.createSpy("validate");
        $.cookie = jasmine.createSpy("cookie").and.returnValue(undefined);
    });

    afterEach(function() {
        jasmine.clock().uninstall();
        fixture.remove();
        window.uri = originals.uri;
        window.binary = originals.binary;
        window.defaultType = originals.defaultType;
        window.postMode = originals.postMode;
        window.mimeTypes = originals.mimeTypes;
        window.mimeTypesByExtension = originals.mimeTypesByExtension;
        window.editor = originals.editor;
        window.ace = originals.ace;
        window.validate = originals.validate;
        $.cookie = originals.cookie;
    });

    it("clears the previous timestamp and starts the initial GET during init", function() {
        $("#last-loaded").text("Last loaded: previous");
        fixture.find("#sourceUrl").val("#/other-resource.json");
        spyOn(window, "get");

        init();

        expect($("#last-loaded").text()).toBe("");
        expect(window.uri).toBe("/other-resource.json");
        expect(window.get).toHaveBeenCalled();
    });

    it("timestamps a successful initial GET after applying the response", function() {
        var deferred = $.Deferred();
        spyOn($, "ajax").and.returnValue(deferred);
        freezeTime();

        get();
        expect($("#last-loaded").text()).toBe("");
        deferred.resolve("response body", "success", response("text/plain"));

        expect(window.editor.getSession().getValue()).toBe("response body");
        expect($("#last-loaded").text()).toBe(timestampText());
    });

    it("timestamps successful JSON responses", function() {
        var deferred = $.Deferred();
        spyOn($, "ajax").and.returnValue(deferred);
        freezeTime();

        get();
        deferred.resolve('{"value":1}', "success", response("application/json"));

        expect(window.editor.getSession().getValue()).toBe('{"value":1}');
        expect($("#last-loaded").text()).toBe(timestampText());
    });

    it("timestamps a successful binary response on the early-return path", function() {
        var deferred = $.Deferred();
        spyOn($, "ajax").and.returnValue(deferred);
        spyOn(window, "setBinary");
        window.mimeTypes["image/png"] = ["png", null, true];
        freezeTime();

        get();
        deferred.resolve("binary response", "success", response("image/png"));

        expect(window.setBinary).toHaveBeenCalledWith(true, true);
        expect($("#last-loaded").text()).toBe(timestampText());
    });

    it("updates the timestamp after each successful reload", function() {
        var first = $.Deferred();
        var second = $.Deferred();
        spyOn($, "ajax").and.returnValues(first, second);
        freezeTime();

        get();
        first.resolve("first", "success", response("text/plain"));
        var firstTimestamp = $("#last-loaded").text();
        jasmine.clock().tick(1000);
        get();
        second.resolve("second", "success", response("text/plain"));

        expect($("#last-loaded").text()).not.toBe(firstTimestamp);
        expect($("#last-loaded").text()).toBe(timestampText());
    });

    it("does not update while a reload is pending and clears after a failed GET", function() {
        var deferred = $.Deferred();
        spyOn($, "ajax").and.returnValue(deferred);
        $("#last-loaded").text("Last loaded: earlier");

        get();
        expect($("#last-loaded").text()).toBe("Last loaded: earlier");
        deferred.reject({ status: 404, statusText: "Not Found" }, "error", "Not Found");

        expect($("#last-loaded").text()).toBe("");
    });

    it("does not change the timestamp when saving", function() {
        var deferred = $.Deferred();
        spyOn($, "ajax").and.returnValue(deferred);
        $("#last-loaded").text("Last loaded: earlier");

        put();
        deferred.resolve("", "success", response("text/plain"));

        expect($("#last-loaded").text()).toBe("Last loaded: earlier");
    });
});
