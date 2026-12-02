package br.com.grupoge21.idesp.constant.token.geoserver;

import lombok.AccessLevel;
import lombok.NoArgsConstructor;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public class GeoserverConstant {

    public static final String PATH_GEOSERVER_FEATURE_TYPES = "%s/rest/workspaces/%s/datastores/%s/featuretypes.json";
    public static final String PATH_GEOSERVER_FEATURE_TYPES_RECAULCULATE = "%s/rest/workspaces/%s/datastores/%s/featuretypes/%s.json?recalculate=nativebbox,latlonbbox";
    public static final String PATH_GEOSERVER_RESTART_CLUSTER = "%s/rest/reload";
}
