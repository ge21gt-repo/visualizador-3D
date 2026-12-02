package br.com.grupoge21.idesp.dto.connection;

import br.com.grupoge21.idesp.dto.BaseEntityDto;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GeoserverConnectionDto extends BaseEntityDto {

    private String name;
    private String url;
    private String workspace;
    private String datastore;
    private Boolean isDefault;
    private String username;
    private String password;

    @Override
    public String toString() {
        return "GeoserverConnectionDto{" +
                "name='" + name + '\'' +
                ", url='" + url + '\'' +
                ", workspace='" + workspace + '\'' +
                ", datastore='" + datastore + '\'' +
                ", isDefault=" + isDefault +
                ", username='" + username + '\'' +
                ", password='" + password + '\'' +
                '}';
    }
}
