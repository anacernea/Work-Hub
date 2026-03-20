package gba.leave.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;

@Entity
@Table(name = "free_days")
public class FreeDay implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "free_day_id")
    private Integer freeDayId;

    @Column(name = "name")
    private String name;

    @Column(name = "date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }


    public Integer getFreeDayId() {
        return freeDayId;
    }

    public void setFreeDayId(Integer freeDayId) {
        this.freeDayId = freeDayId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "free_day_template_id")
    private FreeDayTemplate freeDayTemplate;

    public Company getCompany() {
        return company;
    }

    public void setCompany(Company company) {
        this.company = company;
    }

    public FreeDayTemplate getFreeDayTemplate() {
        return freeDayTemplate;
    }

    public void setFreeDayTemplate(FreeDayTemplate freeDayTemplate) {
        this.freeDayTemplate = freeDayTemplate;
    }

}